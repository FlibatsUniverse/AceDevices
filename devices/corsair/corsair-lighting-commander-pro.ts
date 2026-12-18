export const manifest: Manifest = {
	id: 'corsair/corsair-lighting-commander-pro',
	name: 'Corsair Commander Pro',
	vendor: 'corsair',
	kind: 'controller',
	usb: [
		{ vid: 0x1b1c, pid: 0x0c10 },
		{ vid: 0x1b1c, pid: 0x1d00 },
	],
	grid: [1, 1],
	conflicts: [],
	controls: [
		{
			property: 'LightingMode',
			group: 'lighting',
			label: 'Lighting Mode',
			type: 'combobox',
			values: ['Canvas', 'Forced'],
			default: 'Canvas',
		},
		{
			property: 'forcedColor',
			group: 'lighting',
			label: 'Forced Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'MonitoringCompatibilityMode',
			group: '',
			label: 'Monitoring Compatibility Mode',
			type: 'boolean',
			default: 'false',
			tooltip:
				'This is required for compatibility with other hardware monitors. Enabling will lower frame rate and RGB may stutter when other programs are interacting with this device.',
		},
	],
};

declare let LightingMode: any;
declare let forcedColor: any;
declare let MonitoringCompatibilityMode: any;

export function ledNames() {
	return [];
}
export function ledPositions() {
	return [];
}

export function subdeviceController() {
	return true;
}
export function supportsFanControl() {
	return true;
}

export function usesCorsairMutex() {
	return true;
}

const DeviceMaxLedLimit = 204;
const ProductNames = {
	0x0c10: 'Corsair Commander Pro',
	0x1d00: 'Corsair Obsidian Series 1000D Case',
};

const ChannelArray = [
	['Channel 1', 204],
	['Channel 2', 204],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

let ConnectedFans: any[] = [];
let ConnectedProbes: any[] = [];

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0 || endpoint.interface === 2;
}

export function init(): void {
	host.setName(ProductNames[hid.productId()]);

	if (StateMgr.states.length === 0) {
		StateMgr.Push(new StatePollFans(StateMgr));
		StateMgr.Push(new StatePollTempProbes(StateMgr));
	}

	SetupChannels();
}

export function render(): void {
	hid.clearReadBuffer();

	StateMgr.process();

	SendChannel(0);
	hid.pause(1);

	SendChannel(1);
	hid.pause(1);

	CorsairLightingController.CommitColors();

	if (MonitoringCompatibilityMode) {
		hid.clearReadBuffer();
		hid.read([0x00], 17, 40);
	}
}

export function shutdown() {
	CorsairLightingController.SetChannelToHardwareMode(0);
	CorsairLightingController.SetChannelToHardwareMode(1);
}

function SendChannel(Channel?: any, shutdown = false) {
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	if (!componentChannel) {
		return;
	}

	let ChannelLedCount = componentChannel.LedCount();

	let ColorData: any[] = [];

	if (LightingMode === 'Forced') {
		ColorData = leds.colorArray(forcedColor, ChannelLedCount, 'Separate');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 120;
		ColorData = componentChannel.getPulse(ChannelLedCount, 'Separate');
	} else {
		ColorData = componentChannel.getColors('Separate');
	}

	CorsairLightingController.SetDirectColors(Channel, ColorData);
}

function ClearReadBuffer(timeout = 10) {
	hid.clearReadBuffer();
}

function FindConnectedFans() {
	const config = CorsairLightingController.FetchFanStates();

	const FanStates = CorsairLightingController.fanStates;

	for (let i = 0; i < config.length; i++) {
		const fanState = config[i];

		switch (fanState) {
			case FanStates.disconnected:
				log(`Fan ${i + 1} is Disconnected!`, { toFile: true });
				break;
			case FanStates.deviceBooting:
				log("Device is still booting up. We'll refetch fan states later...", { toFile: true });

				return false;

			case FanStates.dc:
			case FanStates.pwm:
				if (!ConnectedFans.includes(i)) {
					ConnectedFans.push(i);
					fans.create(`Fan ${i + 1}`);
					log(`Found Fan on Port ${i + 1}`, { toFile: true });
				}

				break;
			default:
				log(`Fan ${i + 1}: Unknown Fan State [${fanState}]`, { toFile: true });
		}
	}

	return true;
}

function FindTempSensors() {
	const config = CorsairLightingController.GetTempConfiguration();

	for (let i = 0; i < config.length; i++) {
		if (config[i] === 1) {
			if (!ConnectedProbes.includes(i)) {
				ConnectedProbes.push(i);
				fans.createSensor(`Temperature Probe ${i + 1}`);
				log(`Found Temp Sensor on Port ${i + 1}`, { toFile: true });
			}
		}
	}
}

class StateManager {
	[key: string]: any;
	static [key: string]: any;
	constructor() {
		this.states = [];

		this.currentState = null;
		this.lastProcessTime = Date.now();
		this.interval = 1000;
	}
	UpdateState() {
		if (this.states.length > 0) {
			this.currentState = this.states[this.states.length - 1];
			this.interval = this.currentState.interval || 3000;
		} else {
			this.currentState = null;
		}
	}

	Push(newState?: any) {
		if (!newState) {
			return;
		}

		this.states.push(newState);
		this.UpdateState();
	}

	Replace(newState?: any) {
		this.states.pop();
		this.Push(newState);
	}
	Pop() {
		this.states.pop();
		this.UpdateState();
	}

	Shift() {
		const state = this.states.shift();

		if (state) {
			this.Push(state);
		}
	}

	process() {
		if (Date.now() - this.lastProcessTime < this.interval) {
			return;
		}
		Date.now();

		if (this.currentState !== null) {
			this.currentState.run();
		}

		this.lastProcessTime = Date.now();
	}
}
const StateMgr = new StateManager();

class State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any, interval?: any) {
		this.controller = controller;
		this.interval = interval;
	}
	run() {}
}
class StateSystemMonitoringDisabled extends State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any) {
		super(controller, 5000);
	}
	run() {
		for (const FanID of ConnectedFans) {
			log(`Removing Fan Control: Fan ${FanID + 1}`);
			fans.remove(`Fan ${FanID + 1}`);
		}

		ConnectedFans = [];

		for (const ProbeID of ConnectedProbes) {
			log(`Removing Temperature Probe ${ProbeID + 1}`);
			fans.removeSensor(`Temperature Probe ${ProbeID + 1}`);
		}

		ConnectedProbes = [];

		if (!fans.disabled()) {
			log(`Fan Control Enabled, Fetching Connected Fans...`, { toFile: true });
			this.controller.Replace(new StateEnumerateConnectedFans(this.controller));
		}
	}
}

class StateEnumerateConnectedFans extends State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any) {
		super(controller, 1000);
	}
	run() {
		if (fans.disabled()) {
			log(`Fan Control Disabled...`, { toFile: true });
			this.controller.Push(new StateSystemMonitoringDisabled(this.controller));

			return;
		}

		if (FindConnectedFans()) {
			log(`Found Connected Fans. Starting Polling Loop...`, { toFile: true });
			this.controller.Pop();
		} else {
			log(`Connected Fans are still being initialized by the controller. Delaying Detection!`, { toFile: true });

			this.controller.interval = 5000;
		}
	}
}

class StatePollFans extends State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any) {
		super(controller, 1000);

		this.index = 0;
		this.DetectionAttempts = 0;
		this.MaxDetectionAttempts = 4;
	}
	Reset() {
		this.index = 0;
		this.DetectionAttempts = 0;
	}
	run() {
		if (fans.disabled()) {
			log(`Fan Control Disabled...`, { toFile: true });
			this.Reset();
			this.controller.Push(new StateSystemMonitoringDisabled(this.controller));

			return;
		}

		if (ConnectedFans.length === 0) {
			if (ConnectedFans.length === 0 && this.DetectionAttempts > this.MaxDetectionAttempts) {
				log(
					`Failed to detect any fans after ${this.MaxDetectionAttempts} attempts. We're stopping detection attempts...`,
					{ toFile: true },
				);
				this.controller.Pop();

				return;
			}

			log(`No Connected Fans Known. Fetching Connected Fans... `, { toFile: true });

			this.controller.Shift();

			this.controller.Push(new StateEnumerateConnectedFans(this.controller));
			this.DetectionAttempts++;

			return;
		}

		const rpm = CorsairLightingController.GetFanRPM(ConnectedFans[this.index]);
		fans.setRpm(`Fan ${ConnectedFans[this.index] + 1}`, rpm);

		const level = fans.normalizedLevel(`Fan ${ConnectedFans[this.index] + 1}`);
		CorsairLightingController.SetFanPercent(ConnectedFans[this.index], level * 100);

		log(`Fan ${ConnectedFans[this.index] + 1} RPM: ${rpm}, Level: ${Math.round(level * 100)}%`);

		this.index++;

		if (this.index === ConnectedFans.length) {
			this.index = 0;
			this.controller.Shift();
		}
	}
}

class StateEnumerateConnectedProbes extends State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any) {
		super(controller, 1000);
	}
	run() {
		if (fans.disabled()) {
			log(`Fan Control Disabled...`, { toFile: true });
			this.controller.Push(new StateSystemMonitoringDisabled(this.controller));

			return;
		}

		FindTempSensors();

		this.controller.Pop();
	}
}

class StatePollTempProbes extends State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any) {
		super(controller, 1000);
		this.index = 0;
		this.DetectionAttempts = 0;
		this.MaxDetectionAttempts = 3;
	}
	Reset() {
		this.index = 0;
		this.DetectionAttempts = 0;
	}
	run() {
		if (fans.disabled()) {
			log(`Fan Control Disabled...`, { toFile: true });
			this.Reset();
			this.controller.Push(new StateSystemMonitoringDisabled(this.controller));

			return;
		}

		if (ConnectedProbes.length === 0) {
			if (ConnectedProbes.length === 0 && this.DetectionAttempts > this.MaxDetectionAttempts) {
				log(
					`Failed to detect any Temperature Probes after ${this.MaxDetectionAttempts} attempts. We're stopping detection attempts...`,
					{ toFile: true },
				);
				this.controller.Pop();

				return;
			}

			log(`No Connected Temperature Probes Known. Fetching Connected Temperature Probes... `, { toFile: true });

			this.controller.Shift();
			this.controller.Push(new StateEnumerateConnectedProbes(this.controller));

			this.DetectionAttempts++;

			return;
		}

		const Temperature = CorsairLightingController.GetTempSensorInCelsius(ConnectedProbes[this.index]);

		if (Temperature !== 0) {
			log(`Temperature Probe ${ConnectedProbes[this.index] + 1} is currently at ${Temperature}c`);

			fans.setTemperature(`Temperature Probe ${ConnectedProbes[this.index] + 1}`, Temperature);
		} else {
			log(`Temperature Probe ${ConnectedProbes[this.index] + 1} returned a bad read!`);
		}

		this.index++;

		if (this.index === ConnectedProbes.length) {
			this.index = 0;
			this.controller.Shift();
		}
	}
}

class CorsairLightingControllerProtocol {
	[key: string]: any;
	static [key: string]: any;
	constructor() {
		this.writeLength = 65;
		this.readLength = 17;
		this.maxFanCount = 6;
		this.maxProbeCount = 4;

		this.modes = Object.freeze({
			hardware: 1,
			1: 'hardware',
			software: 2,
			2: 'software',
		});

		this.commandIds = Object.freeze({
			firmware: 0x02,
			getConnectedProbes: 0x10,
			getTemperatureReading: 0x11,

			getFanStates: 0x20,
			getFanRPM: 0x21,
			getFanSpeedPercentage: 0x22,
			setfanSpeedPercentage: 0x23,
			setFanRPM: 0x24,
			directColors: 0x032,
			commit: 0x33,
			startDirect: 0x34,
			reset: 0x37,
			mode: 0x38,
		});

		this.fanStates = Object.freeze({
			disconnected: 0x00,
			dc: 0x01,
			pwm: 0x02,
			deviceBooting: 0x03,
		});
	}

	FetchFirmwareVersion() {
		const packet = [0x00, this.commandIds.firmware];
		ClearReadBuffer(1);

		hid.write(packet, this.writeLength);

		const data = hid.read([0x00], this.readLength);
		log(data);
	}

	SetChannelToHardwareMode(ChannelId?: any) {
		this.SetChannelMode(ChannelId, this.modes.hardware);
	}

	SetChannelToSoftwareMode(ChannelId?: any) {
		this.SetChannelMode(ChannelId, this.modes.software);
	}

	SetChannelMode(ChannelId?: any, Mode?: any) {
		const packet = [0x00, this.commandIds.mode, ChannelId, Mode];

		hid.write(packet, this.writeLength);
	}

	SetDirectColors(ChannelId?: any, RGBData?: any) {
		CorsairLightingController.SetChannelToSoftwareMode(ChannelId);

		CorsairLightingController.StartDirectColorSend(ChannelId);

		let ledsSent = 0;

		let TotalLedCount = RGBData[0].length >= 204 ? 204 : RGBData[0].length;

		while (TotalLedCount > 0) {
			const ledsToSend = TotalLedCount >= 50 ? 50 : TotalLedCount;

			CorsairLightingController.StreamDirectColors(
				ledsSent,
				ledsToSend,
				0,
				RGBData[0].splice(0, ledsToSend),
				ChannelId,
			);

			CorsairLightingController.StreamDirectColors(
				ledsSent,
				ledsToSend,
				1,
				RGBData[1].splice(0, ledsToSend),
				ChannelId,
			);

			CorsairLightingController.StreamDirectColors(
				ledsSent,
				ledsToSend,
				2,
				RGBData[2].splice(0, ledsToSend),
				ChannelId,
			);

			ledsSent += ledsToSend;
			TotalLedCount -= ledsToSend;
		}
	}

	StartDirectColorSend(ChannelId?: any) {
		const packet = [0x00, this.commandIds.startDirect, ChannelId];

		hid.write(packet, this.writeLength);
	}

	StreamDirectColors(startIdx?: any, count?: any, colorChannelId?: any, data?: any, channelId?: any) {
		let packet = [0x00, this.commandIds.directColors, channelId, startIdx, count, colorChannelId];
		packet = packet.concat(data);

		hid.write(packet, this.writeLength);
	}
	CommitColors() {
		const packet = [0x00, this.commandIds.commit, 0xff];

		hid.write(packet, this.writeLength);
	}
	FetchFanStates() {
		let packet = [0x00, this.commandIds.getFanStates];
		ClearReadBuffer(1);

		hid.write(packet, this.writeLength);
		packet = hid.read([0x00], this.readLength);

		return packet.slice(2, 2 + this.maxFanCount);
	}

	GetFanRPM(fanId?: any) {
		let packet = [0x00, this.commandIds.getFanRPM, fanId];
		ClearReadBuffer(1);

		hid.write(packet, this.writeLength);
		packet = hid.read([0x00], this.readLength);

		return (packet[2] << 8) + packet[3];
	}

	SetFanPercent(fanId?: any, percent?: any) {
		const packet = [0x00, this.commandIds.setfanSpeedPercentage, fanId, percent];

		hid.write(packet, this.writeLength);
	}

	SetFanRPM(fanId?: any, rpm?: any) {
		const low = rpm & 0xff;
		const high = rpm >> 8;

		const packet = [0x00, this.commandIds.setFanRPM, fanId, high, low];

		hid.write(packet, this.writeLength);
	}
	GetTempConfiguration() {
		let packet = [0x00, this.commandIds.getConnectedProbes];
		ClearReadBuffer(1);

		hid.write(packet, this.writeLength);
		packet = hid.read([0x00], this.readLength);

		return packet.slice(2, 2 + this.maxProbeCount);
	}

	GetTempSensorReading(sensorId?: any) {
		let packet = [0x00, this.commandIds.getTemperatureReading, sensorId];
		ClearReadBuffer(1);

		hid.write(packet, this.writeLength);
		packet = hid.read([0x00], this.readLength);

		let reading = (packet[2] << 8) + packet[3];

		if (reading === 0) {
			log(`Failed to read temp sensor! retrying...`);
			packet = hid.read([0x00], this.readLength);
			reading = (packet[2] << 8) + packet[3];
		}

		return reading;
	}
	GetTempSensorInCelsius(sensorId?: any) {
		const reading = this.GetTempSensorReading(sensorId);

		return reading / 100;
	}
}
const CorsairLightingController = new CorsairLightingControllerProtocol();
