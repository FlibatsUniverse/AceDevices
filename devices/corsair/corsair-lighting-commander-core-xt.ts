export const manifest: Manifest = {
	id: 'corsair/corsair-lighting-commander-core-xt',
	name: 'Corsair Commander Core XT',
	vendor: 'corsair',
	kind: 'controller',
	usb: [{ vid: 0x1b1c, pid: 0x0c2a }],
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
	],
};

declare let LightingMode: any;
declare let forcedColor: any;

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

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0x0000 && endpoint.usage === 0x0001 && endpoint.usage_page === 0xff42;
}

const options = {
	developmentFirmwareVersion: '1.3.54',
};

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		const channelInfo = ChannelArray[i];

		if (channelInfo) {
			leds.addChannel(...channelInfo);
		}
	}
}

let ConnectedFans: any[] = [];
let ConnectedProbes: any[] = [];
let savedLedCount;
const DeviceMaxLedLimit = 264;

const ChannelArray = [
	['4 pin Ports', 204, 204],
	['3 Pin Lighting Channel', 128, 60],
];

const FanControllerArray = ['Fan 1', 'Fan 2', 'Fan 3', 'Fan 4', 'Fan 5', 'Fan 6'];

export function init(): void {
	if (StateMgr.states.length === 0) {
		StateMgr.Push(new StateSetFanSpeeds(StateMgr));
		StateMgr.Push(new StatePollTempProbes(StateMgr));
		StateMgr.Push(new StatePollFanSpeeds(StateMgr));
	}

	Corsair.SetMode('Software');
	Corsair.FetchDeviceInformation();

	const SupportedLightingEndpoint = Corsair.FindLightingEndpoint();

	if (SupportedLightingEndpoint === Corsair.Endpoints.LightingController) {
		Corsair.config.IsLightingController = true;
	}

	if (SupportedLightingEndpoint != 0) {
		Corsair.OpenHandle('Lighting', SupportedLightingEndpoint);
	}

	savedLedCount = -1;

	SetupChannels();

	SetFanLedCount();
}

export function render(): void {
	StateMgr.process();

	SendColorData();
}
export function shutdown() {
	Corsair.SetMode('Hardware');
}

function GetFanSettings() {
	const FanData = Corsair.FetchFanStates();

	if (fans.disabled()) {
		log('System Monitoring disabled...', { toFile: true });

		return false;
	}

	if (ConnectedFans.length !== 0) {
		return true;
	}

	for (let i = 0; i < FanData.length; i++) {
		const fanState = FanData[i];

		switch (fanState) {
			case 1:
				log(`${FanControllerArray[i]} is Disconnected!`);
				break;
			case 4:
				log("Device is still booting up. We'll refetch fan states later...", { toFile: true });
				ConnectedFans = [];

				return false;
			case 7:
				if (!ConnectedFans.includes(i)) {
					fans.create(FanControllerArray[i]);
					ConnectedFans.push(i);
					log(`Found ${FanControllerArray[i]}`);
				}

				break;
			default:
				log(`${FanControllerArray[i]}: Unknown Fan State [${fanState}]`, { toFile: true });
		}
	}

	return true;
}

function SendColorData() {
	const ChannelLedCount = leds.channel(ChannelArray[1][0]).LedCount();

	if (savedLedCount !== ChannelLedCount) {
		savedLedCount = ChannelLedCount;
		SetFanLedCount(ChannelLedCount);
	}

	const RGBData = GetColors();

	Corsair.SendRGBData(RGBData);
}

function GetColors() {
	const RGBData: any[] = [];

	RGBData.push(...Get3PinColors());

	RGBData.push(...Get4PinColors());

	return RGBData;
}

function Get4PinColors() {
	const componentChannel = leds.channel(ChannelArray[0][0]);

	if (!componentChannel) {
		return [];
	}

	let ChannelLedCount = componentChannel.LedCount();

	const ChannelData: any[] = [];

	if (LightingMode === 'Forced') {
		return leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	}

	if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 34 * 4;

		const pulseColor = leds.channelPulseColor(ChannelArray[0][0]);

		return leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	}

	const components = componentChannel.getComponentNames();

	for (let i = 0; i < components.length; i++) {
		let ComponentColors;

		if (!componentChannel.shouldPulseColors()) {
			ComponentColors = componentChannel.getComponentColors(components[i], 'Inline');

			const QLFanLedCount = 34;

			if (ComponentColors.length < QLFanLedCount * 3) {
				ComponentColors.push(...new Array(QLFanLedCount * 3 - ComponentColors.length).fill(0));
			}
		} else {
			ComponentColors = [];

			for (let j = 0; j < 34; j++) {
				ComponentColors.push(...[0, 128, 0]);
			}
		}

		ChannelData.push(...ComponentColors);
	}

	return ChannelData;
}

function Get3PinColors() {
	let ChannelData: any[] = [];
	const Channel = leds.channel(ChannelArray[1][0]);

	if (!Channel) {
		return [];
	}

	let ChannelLedCount = Channel.LedCount();

	if (LightingMode === 'Forced') {
		ChannelData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (Channel.shouldPulseColors()) {
		ChannelLedCount = 0;

		const pulseColor = leds.channelPulseColor(ChannelArray[1][0]);
		ChannelData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		const components = Channel.getComponentNames();

		for (let i = 0; i < components.length; i++) {
			const ComponentColors = Channel.getComponentColors(components[i], 'Inline');
			ChannelData.push(...ComponentColors);
		}
	}

	return ChannelData;
}

function SetFanLedCount(ledCount?: any) {
	const FanSettings = [0x00, 0x08, 0x06, 0x01, 0x11, 0x00, 0x00, 0x00, 0x0d, 0x00, 0x07];
	const offset = 11;

	for (let iIdx = 0; iIdx < 7; iIdx++) {
		FanSettings[offset + iIdx * 2] = 0x01;
		FanSettings[offset + iIdx * 2 + 1] = iIdx === 0 ? 0x01 : 0x06;
	}

	const StripSettings = [
		0x00,
		Corsair.ConnectionType,
		Corsair.CommandIds.writeEndpoint,
		0x02,
		0x11,
		0x00,
		0x00,
		0x00,
		0x0c,
		0x00,
		0x07,
	];
	StripSettings[11] = ledCount & 0xff;
	StripSettings[12] = ledCount >> 8;

	Corsair.OpenHandle('Background', Corsair.Endpoints.LedCount_4Pin);
	Corsair.CheckHandle('Background');

	hid.write(FanSettings, Corsair.GetWriteLength());
	hid.read([0x00], Corsair.GetReadLength());

	Corsair.OpenHandle('Auxiliary', Corsair.Endpoints.LedCount_3Pin);
	Corsair.CheckHandle('Auxiliary');

	hid.write(StripSettings, Corsair.GetWriteLength());
	hid.read([0x00], Corsair.GetReadLength());

	Corsair.CloseHandle('Auxiliary');
	Corsair.CloseHandle('Background');

	const packet = [0x00, Corsair.ConnectionType, Corsair.CommandIds.confirmChange, 1];
	hid.write(packet, Corsair.GetWriteLength());
	hid.read(packet, Corsair.GetReadLength());
}

class BinaryUtils {
	[key: string]: any;
	static [key: string]: any;
	static WriteInt16LittleEndian(value?: any) {
		return [value & 0xff, (value >> 8) & 0xff];
	}
	static WriteInt16BigEndian(value?: any) {
		return this.WriteInt16LittleEndian(value).reverse();
	}
	static ReadInt16LittleEndian(array?: any) {
		return (array[0] & 0xff) | ((array[1] & 0xff) << 8);
	}
	static ReadInt16BigEndian(array?: any) {
		return this.ReadInt16LittleEndian(array.slice(0, 2).reverse());
	}
	static ReadInt32LittleEndian(array?: any) {
		return (
			(array[0] & 0xff) | ((array[1] << 8) & 0xff00) | ((array[2] << 16) & 0xff0000) | ((array[3] << 24) & 0xff000000)
		);
	}
	static ReadInt32BigEndian(array?: any) {
		return this.ReadInt32LittleEndian(array.slice(0, 4).reverse());
	}
	static WriteInt32LittleEndian(value?: any) {
		return [value & 0xff, (value >> 8) & 0xff, (value >> 16) & 0xff, (value >> 24) & 0xff];
	}
	static WriteInt32BigEndian(value?: any) {
		return this.WriteInt32LittleEndian(value).reverse();
	}
}

function getKeyByValue(object?: any, value?: any) {
	const Key = Object.keys(object).find((key) => object[key] === value);

	return parseInt(Key || '');
}

function decimalToHex(d?: any, padding = 2) {
	let hex = Number(d).toString(16);

	while (hex.length < padding) {
		hex = '0' + hex;
	}

	return '0x' + hex;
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
			log(`Removing Fan Control: ${FanControllerArray[FanID]}`);
			fans.remove(FanControllerArray[FanID]);
		}

		ConnectedFans = [];

		for (const ProbeID of ConnectedProbes) {
			log(`Removing Temperature Probe ${ProbeID + 1}`);
			fans.removeSensor(`Temperature Probe ${ProbeID + 1}`);
		}

		ConnectedProbes = [];

		if (!fans.disabled()) {
			log(`Fan Control Enabled, Fetching Connected Fans...`);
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
			log(`Fan Control Disabled...`);
			this.controller.Push(new StateSystemMonitoringDisabled(this.controller));

			return;
		}

		if (GetFanSettings()) {
			log(`Found Connected Fans. Starting Polling Loop...`);
			this.controller.Pop();
		} else {
			log(`Connected Fans are still being initialized by the controller. Delaying Detection!`, { toFile: true });

			this.interval = 5000;
		}
	}
}

class StatePollFanSpeeds extends State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any) {
		super(controller, 2000);
	}
	run() {
		if (fans.disabled()) {
			log(`Fan Control Disabled...`);
			this.controller.Push(new StateSystemMonitoringDisabled(this.controller));

			return;
		}

		if (ConnectedFans.length === 0) {
			log(`No Connected Fans Known. Fetching Connected Fans... `);
			this.controller.Push(new StateEnumerateConnectedFans(this.controller));

			return;
		}

		const FanSpeeds = Corsair.FetchFanRPM();

		for (let i = 0; i < FanSpeeds.length; i++) {
			const fanRPM = FanSpeeds[i];

			if (fanRPM > 0) {
				log(`${FanControllerArray[i]} is running at rpm ${fanRPM}`);
			}

			fans.setRpm(FanControllerArray[i], fanRPM);
		}

		this.controller.Shift();
	}
}

class StatePollTempProbes extends State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any) {
		super(controller, 2000);
	}
	run() {
		if (fans.disabled()) {
			log(`Fan Control Disabled...`);
			this.controller.Push(new StateSystemMonitoringDisabled(this.controller));

			return;
		}

		const Temperatures = Corsair.FetchTemperatures();

		for (let i = 0; i < Temperatures.length; i++) {
			const temperature = Temperatures[i];

			if (!ConnectedProbes.includes(i)) {
				ConnectedProbes.push(i);
				fans.createSensor(`Temperature Probe ${i + 1}`);
				log(`Found Temperature Sensor on Port ${i + 1}`, { toFile: true });
			}

			fans.setTemperature(`Temperature Probe ${i + 1}`, temperature);
			log(`Temperature Probe ${i + 1} is at ${temperature}C`);
		}

		this.controller.Shift();
	}
}

class StateSetFanSpeeds extends State {
	[key: string]: any;
	static [key: string]: any;
	constructor(controller?: any) {
		super(controller, 2000);
	}
	run() {
		if (fans.disabled()) {
			log(`Fan Control Disabled...`);
			this.controller.Push(new StateSystemMonitoringDisabled(this.controller));

			return;
		}

		if (ConnectedFans.length === 0) {
			log(`No Connected Fans Known. Fetching Connected Fans... `);
			this.controller.Push(new StateEnumerateConnectedFans(this.controller));

			return;
		}

		Corsair.SetFanSpeeds();

		this.controller.Shift();
	}
}

export class ModernCorsairProtocol {
	[key: string]: any;
	static [key: string]: any;
	constructor(options: any = {}) {
		this.ConfiguredDeviceBuffer = false;

		this.config = {
			IsLightingController: typeof options.IsLightingController === 'boolean' ? options.IsLightingController : false,
			developmentFirmwareVersion:
				typeof options.developmentFirmwareVersion === 'string' ? options.developmentFirmwareVersion : 'Unknown',
			LedChannelSpacing: typeof options.LedChannelSpacing === 'number' ? options.LedChannelSpacing : 0,
			WriteLength: 0,
			ReadLength: 0,
		};

		this.KeyCodes = [];
		this.KeyCount = 0;

		this.ConnectionTypes = Object.freeze({
			WiredCommand: 0x08,
			WirelessCommand: 0x09,
		});
		this.ConnectionType = this.ConnectionTypes.WiredCommand;

		this.CommandIds = Object.freeze({
			setProperty: 0x01,
			getProperty: 0x02,
			closeHandle: 0x05,
			writeEndpoint: 0x06,
			streamEndpoint: 0x07,
			readEndpoint: 0x08,
			checkHandle: 0x09,
			openEndpoint: 0x0d,
			pingDevice: 0x12,
			confirmChange: 0x15,
		});

		this.Modes = Object.freeze({
			Hardware: 0x01,
			0x01: 'Hardware',
			Software: 0x02,
			0x02: 'Software',
		});

		this.Properties = Object.freeze({
			pollingRate: 0x01,
			brightness: 0x02,
			mode: 0x03,
			angleSnap: 0x07,
			idleMode: 0x0d,
			batteryLevel: 0x0f,
			batteryStatus: 0x10,
			vid: 0x11,
			pid: 0x12,
			firmware: 0x13,
			BootLoaderFirmware: 0x14,
			WirelessChipFirmware: 0x15,
			dpiProfile: 0x1e,
			dpiMask: 0x1f,
			dpiX: 0x21,
			dpiY: 0x22,
			idleModeTimeout: 0x37,
			layout: 0x41,
			BrightnessLevel: 0x44,
			WinLockState: 0x45,
			LockedShortcuts: 0x4a,
			maxPollingRate: 0x96,
			ButtonResponseOptimization: 0xb0,
		});

		this.PropertyNames = Object.freeze({
			0x01: 'Polling Rate',
			0x02: 'HW Brightness',
			0x03: 'Mode',
			0x07: 'Angle Snapping',
			0x0d: 'Idle Mode',
			0x0f: 'Battery Level',
			0x10: 'Battery Status',
			0x11: 'Vendor Id',
			0x12: 'Product Id',
			0x13: 'Firmware Version',
			0x1e: 'DPI Profile',
			0x1f: 'DPI Mask',
			0x21: 'DPI X',
			0x22: 'DPI Y',
			0x37: 'Idle Mode Timeout',
			0x41: 'HW Layout',
			0x44: 'Brightness Level',
			0x45: 'WinLock Enabled',
			0x4a: 'WinLock Disabled Shortcuts',
			0x5f: 'MultipointConnectionSupport',
			0x96: 'Max Polling Rate',
		});

		this.Endpoints = Object.freeze({
			Lighting: 0x01,
			Buttons: 0x02,
			PairingID: 0x05,
			FanRPM: 0x17,
			FanSpeeds: 0x18,
			FanStates: 0x1a,
			LedCount_3Pin: 0x1d,
			LedCount_4Pin: 0x1e,
			TemperatureData: 0x21,
			LightingController: 0x22,
			ErrorLog: 0x27,
		});

		this.EndpointNames = Object.freeze({
			0x01: 'Lighting',
			0x02: 'Buttons',
			0x17: 'Fan RPM',
			0x18: 'Fan Speeds',
			0x1a: 'Fan States',
			0x1d: '3Pin Led Count',
			0x1e: '4Pin Led Count',
			0x21: 'Temperature Probes',
			0x22: 'Lighting Controller',
			0x27: 'Error Log',
		});

		this.ChargingStates = Object.freeze({
			1: 'Charging',
			2: 'Discharging',
			3: 'Fully Charged',
		});

		this.DataTypes = Object.freeze({
			FanRPM: 0x06,
			FanDuty: 0x07,
			FanStates: 0x09,
			TemperatureProbes: 0x10,
			LedCount3Pin: 0x0c,
			FanTypes: 0x0d,
			LedConfig: 0x0f,
			LightingController: 0x12,
		});

		this.Handles = Object.freeze({
			Lighting: 0x00,
			Background: 0x01,
			Auxiliary: 0x02,
		});

		this.HandleNames = Object.freeze({
			0x00: 'Lighting',
			0x01: 'Background',
			0x02: 'Auxiliary',
		});

		this.FanStates = Object.freeze({
			Disconnected: 0x01,
			Initializing: 0x04,
			Connected: 0x07,
		});

		this.FanTypes = Object.freeze({
			QL: 0x06,
			SpPro: 0x05,
		});

		this.PollingRates = Object.freeze({
			1: '125hz',
			2: '250hz',
			3: '500hz',
			4: '1000hz',
			5: '2000hz',
		});

		this.PollingRateNames = Object.freeze({
			'125hz': 1,
			'250hz': 2,
			'500hz': 3,
			'1000hz': 4,
			'2000hz': 5,
		});

		this.Layouts = Object.freeze({
			0x01: 'ANSI',
			ANSI: 0x01,
			0x02: 'ISO',
			ISO: 0x02,
		});

		this.KeyStates = Object.freeze({
			Disabled: 0,
			0: 'Disabled',
			Enabled: 1,
			1: 'Enabled',
		});
	}

	GetNameOfHandle(Handle?: any) {
		if (this.HandleNames.hasOwnProperty(Handle)) {
			return this.HandleNames[Handle];
		}

		return 'Unknown Handle';
	}

	log(Message?: any) {
		log(Message);
	}

	PingDevice() {
		let packet = [0x00, this.ConnectionType, this.CommandIds.pingDevice];
		hid.write(packet, this.GetWriteLength());
		packet = hid.read(packet, this.GetReadLength());

		if (packet[2] !== 0x12) {
			return false;
		}

		return true;
	}

	SetKeyStates(Enabled?: any) {
		this.KeyCodes = [];

		for (let iIdx = 0; iIdx < this.KeyCount; iIdx++) {
			this.KeyCodes.push(Enabled);
		}

		this.WriteToEndpoint('Background', this.Endpoints.Buttons, this.KeyCodes);
	}

	SetSingleKey(KeyID?: any, Enabled?: any) {
		this.KeyCodes[KeyID - 1] = Enabled;

		this.WriteToEndpoint('Background', this.Endpoints.Buttons, this.KeyCodes);
	}

	GetWriteLength() {
		if (!this.ConfiguredDeviceBuffer) {
			this.FindBufferLengths();
		}

		return this.config.WriteLength;
	}
	GetReadLength() {
		if (!this.ConfiguredDeviceBuffer) {
			this.FindBufferLengths();
		}

		return this.config.ReadLength;
	}

	FindBufferLengths() {
		if (this.ConfiguredDeviceBuffer) {
			return;
		}

		const HidInfo = hid.info();
		this.log(`Setting up device Buffer Lengths...`);

		if (HidInfo.writeLength != 0) {
			this.config.WriteLength = HidInfo.writeLength;
			this.log(`Write length set to ${this.config.WriteLength}`);
		}

		if (HidInfo.readLength != 0) {
			this.config.ReadLength = HidInfo.readLength;
			this.log(`Read length set to ${this.config.ReadLength}`);
		}

		this.ConfiguredDeviceBuffer = true;
	}
	FetchDeviceInformation() {
		log(`Vid: [${decimalToHex(this.FetchProperty(this.Properties.vid), 4)}]`);
		log(`Pid: [${decimalToHex(this.FetchProperty(this.Properties.pid), 4)}]`);

		this.FetchFirmware();
	}
	FindLightingEndpoint() {
		let SupportedLightingEndpoint = -1;

		if (this.IsEndpointSupported(this.Endpoints.Lighting)) {
			SupportedLightingEndpoint = this.Endpoints.Lighting;
		} else if (this.IsEndpointSupported(this.Endpoints.LightingController)) {
			SupportedLightingEndpoint = this.Endpoints.LightingController;
		}

		log(`Supported Lighting Style: [${this.EndpointNames[SupportedLightingEndpoint]}]`, { toFile: true });

		return SupportedLightingEndpoint;
	}

	IsPropertySupported(PropertyId?: any) {
		return this.FetchProperty(PropertyId) !== -1;
	}

	DumpAllSupportedProperties() {
		const SupportedProperties: any[] = [];

		for (let i = 0; i < 0x64; i++) {
			if (this.IsPropertySupported(i)) {
				SupportedProperties.push(i);
			}
		}

		for (const property of SupportedProperties) {
			log(`Supports Property: [${decimalToHex(property, 2)}], ${this.PropertyNames[property]}`, { toFile: true });
		}

		return SupportedProperties;
	}

	IsEndpointSupported(Endpoint?: any) {
		this.CloseHandleIfOpen('Background');

		const isHandleSupported = this.OpenHandle('Background', Endpoint) === 0;

		if (isHandleSupported) {
			this.CloseHandle('Background');
		}

		return isHandleSupported;
	}

	DumpAllSupportedEndpoints() {
		const SupportedEndpoints: any[] = [];

		for (let i = 0; i < 0x80; i++) {
			if (this.IsEndpointSupported(i)) {
				SupportedEndpoints.push(i);
			}
		}

		for (const endpoint of SupportedEndpoints) {
			log(`Supports Endpoint: [${decimalToHex(endpoint, 2)}], ${this.EndpointNames[endpoint]}`, { toFile: true });
		}

		return SupportedEndpoints;
	}

	FetchFirmware() {
		const data = this.ReadProperty(this.Properties.firmware);

		if (this.CheckError(data, 'FetchFirmware')) {
			return 'Unknown';
		}

		const firmwareString = `${data[4]}.${data[5]}.${data[6]}`;
		log(`Firmware Version: [${firmwareString}]`, { toFile: true });

		if (this.config.developmentFirmwareVersion !== 'Unknown') {
			log(`Developed on Firmware [${this.config.developmentFirmwareVersion}]`, { toFile: true });
		}

		return firmwareString;
	}

	SetDPI(DPI?: any) {
		const CurrentDPI = this.FetchProperty('DPI X');

		if (CurrentDPI !== DPI) {
			log(`Current device DPI is [${CurrentDPI}], Desired value is [${DPI}]. Setting DPI!`);
			this.SetProperty(this.Properties.dpiX, DPI);
			this.SetProperty(this.Properties.dpiY, DPI);

			log(`DPI X is now [${this.FetchProperty(this.Properties.dpiX)}]`);
			log(`DPI Y is now [${this.FetchProperty(this.Properties.dpiX)}]`);
		}
	}

	FetchBatteryStatus() {
		const BatteryLevel = this.FetchProperty(this.Properties.batteryLevel);
		const ChargingState = this.FetchProperty(this.Properties.batteryStatus);

		return [BatteryLevel, ChargingState];
	}

	CheckError(Data?: any, Context?: any) {
		const hasError = Data[3] ?? false;

		if (!hasError) {
			return hasError;
		}

		const caller_line = new Error().stack.split('\n')[2];
		const caller_function = caller_line.slice(0, caller_line.indexOf('@'));
		const line_number = caller_line.slice(caller_line.lastIndexOf(':') + 1);
		const caller_context = `${caller_function}():${line_number}`;

		switch (Data[3]) {
			case 1:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: Invalid Value Set!`);
				break;

			case 3:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: Operation Failed!`);
				break;

			case 5:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: Property is not supported on this device!`);
				break;

			case 9:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: Property is read only!`);
				break;
			case 13:
			case 55:
				return 0;
			default:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: ${Context}`);
		}

		return hasError;
	}

	CheckAndSetProperty(PropertyId?: any, Value?: any) {
		if (typeof PropertyId === 'string') {
			PropertyId = getKeyByValue(this.PropertyNames, PropertyId);
		}

		const CurrentValue = this.FetchProperty(PropertyId);

		if (CurrentValue !== Value) {
			log(
				`Device ${this.PropertyNames[PropertyId]} is currently [${CurrentValue}]. Desired Value is [${Value}]. Setting Property!`,
			);

			this.SetProperty(PropertyId, Value);
			hid.read([0x00], this.GetReadLength(), 5);

			const NewValue = this.FetchProperty(PropertyId);
			log(`Device ${this.PropertyNames[PropertyId]} is now [${NewValue}]`);

			return NewValue === Value;
		}

		return true;
	}

	FetchProperty(PropertyId?: any) {
		if (typeof PropertyId === 'string') {
			PropertyId = getKeyByValue(this.PropertyNames, PropertyId);
		}

		const data = this.ReadProperty(PropertyId);

		if (data.length === 0) {
			return -1;
		}

		return BinaryUtils.ReadInt32LittleEndian(data.slice(4, 7));
	}

	SetProperty(PropertyId?: any, Value?: any) {
		if (typeof PropertyId === 'string') {
			PropertyId = getKeyByValue(this.PropertyNames, PropertyId);
		}

		let packet = [
			0x00,
			this.ConnectionType,
			this.CommandIds.setProperty,
			PropertyId,
			0x00,
			Value & 0xff,
			(Value >> 8) & 0xff,
			(Value >> 16) & 0xff,
		];
		hid.write(packet, this.GetWriteLength());
		packet = hid.read(packet, this.GetReadLength());

		const ErrorCode = this.CheckError(packet, `SetProperty`);

		if (ErrorCode === 1) {
			log(
				`Failed to set Property [${this.PropertyNames[PropertyId]}, ${decimalToHex(PropertyId, 2)}]. [${Value}] is an Invalid Value`,
			);

			return ErrorCode;
		}

		if (ErrorCode === 3) {
			log(
				`Failed to set Property [${this.PropertyNames[PropertyId]}, ${decimalToHex(PropertyId, 2)}]. Are you sure it's supported?`,
			);

			return ErrorCode;
		}

		if (ErrorCode === 9) {
			log(
				`Failed to set Property [${this.PropertyNames[PropertyId]}, ${decimalToHex(PropertyId, 2)}]. The device says this is a read only property!`,
			);

			return ErrorCode;
		}

		return 0;
	}

	ReadProperty(PropertyId?: any) {
		let packet = [0x00, this.ConnectionType, this.CommandIds.getProperty, PropertyId, 0x00];
		hid.clearReadBuffer();
		hid.write(packet, this.GetWriteLength());
		packet = hid.read(packet, this.GetReadLength());

		const ErrorCode = this.CheckError(packet, `ReadProperty`);

		if (ErrorCode) {
			log(
				`Failed to read Property [${this.PropertyNames[PropertyId]}, ${decimalToHex(PropertyId, 2)}]. Are you sure it's supported?`,
			);

			return [];
		}

		return packet;
	}

	SendCommand(data?: any) {
		hid.clearReadBuffer();

		const SubDeviceId = 0;

		const packet = [0x00, 0x08 | SubDeviceId];

		packet.push(...data);

		hid.write(packet, this.GetWriteLength());

		const returnPacket = hid.read([0x00], this.GetReadLength());

		return returnPacket;
	}

	OpenHandle(Handle?: any, Endpoint?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}

		const packet = [0x00, this.ConnectionType, this.CommandIds.openEndpoint, Handle, Endpoint];
		hid.clearReadBuffer();
		hid.write(packet, this.GetWriteLength());

		const returnPacket = hid.read(packet, this.GetReadLength());

		const ErrorCode = this.CheckError(returnPacket, `OpenEndpoint`);

		if (ErrorCode) {
			log(
				`Failed to open Endpoint [${this.EndpointNames[Endpoint]}, ${decimalToHex(Endpoint, 2)}] on Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Are you sure it's supported and wasn't already open?`,
			);
		}

		return ErrorCode;
	}

	CloseHandle(Handle?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}
		let packet = [0x00, this.ConnectionType, this.CommandIds.closeHandle, 1, Handle];
		hid.clearReadBuffer();
		hid.write(packet, this.GetWriteLength());
		packet = hid.read(packet, this.GetReadLength());

		const ErrorCode = this.CheckError(packet, `CloseEndpoint`);

		if (ErrorCode) {
			log(`Failed to close Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. was it even open?`);
		}

		return ErrorCode;
	}

	CloseHandleIfOpen(Handle?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}

		if (this.IsHandleOpen(Handle)) {
			log(`${this.GetNameOfHandle(Handle)} Handle is open. Closing...`);
			this.CloseHandle(Handle);
		}
	}

	IsHandleOpen(Handle?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}

		hid.clearReadBuffer();

		let packet = [0x00, this.ConnectionType, this.CommandIds.checkHandle, Handle, 0x00];
		hid.write(packet, this.GetWriteLength());
		packet = hid.read(packet, this.GetReadLength());

		const isOpen = packet[3] !== 3;

		return isOpen;
	}

	CheckHandle(Handle?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}
		let packet = [0x00, this.ConnectionType, this.CommandIds.checkHandle, Handle, 0x00];
		hid.clearReadBuffer();
		hid.write(packet, this.GetWriteLength());
		packet = hid.read(packet, this.GetReadLength());

		const ErrorCode = this.CheckError(packet, `CheckHandle`);

		if (ErrorCode) {
			this.CloseHandle(Handle);
			log(`Failed to check Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Did you open it?`);

			return ErrorCode;
		}

		return packet;
	}

	ReadFromEndpoint(Handle?: any, Endpoint?: any, Command?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}

		if (this.IsHandleOpen(Handle)) {
			log(
				`CorsairProtocol: Handle is already open: [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Attemping to close...`,
			);
			this.CloseHandle(Handle);
		}

		const ErrorCode = this.OpenHandle(Handle, Endpoint);

		if (ErrorCode) {
			this.CloseHandle(Handle);
			log(
				`CorsairProtocol: Failed to open Device Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Aborting ReadEndpoint operation.`,
			);

			return [];
		}

		hid.clearReadBuffer();

		hid.write([0x00, this.ConnectionType, this.CommandIds.readEndpoint, Handle], this.GetWriteLength());

		let Data: any[] = [];
		Data = hid.read([0x00], this.GetReadLength());

		let RetryCount = 4;

		do {
			RetryCount--;
			hid.write([0x00, this.ConnectionType, this.CommandIds.readEndpoint, Handle], this.GetWriteLength());
			Data = hid.read(Data, this.GetReadLength());

			if (this.DataTypes[Data[4]] !== this.DataTypes[Command]) {
				log(
					`Invalid Command Read: Got [${this.DataTypes[Data[2]]}][${Data[4]}], Wanted [${this.DataTypes[Command]}][${Command}]`,
				);
			}
		} while (this.DataTypes[Data[4]] !== this.DataTypes[Command] && RetryCount > 0);

		this.CloseHandle(Handle);

		return Data;
	}

	WriteToEndpoint(Handle?: any, Endpoint?: any, Data?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}

		if (this.IsHandleOpen(Handle)) {
			log(
				`CorsairProtocol: Handle is already open: [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Attemping to close...`,
			);

			this.CloseHandle(Handle);
		}

		let ErrorCode = this.OpenHandle(Handle, Endpoint);

		if (ErrorCode) {
			log(
				`CorsairProtocol: Failed to open Device Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Aborting WriteEndpoint operation.`,
			);

			return ErrorCode;
		}

		let packet = [0x00, this.ConnectionType, this.CommandIds.writeEndpoint, Handle];
		packet.push(...BinaryUtils.WriteInt32LittleEndian(Data.length));
		packet.push(...Data);

		hid.clearReadBuffer();
		hid.write(packet, this.GetWriteLength());

		packet = hid.read([0x00], this.GetReadLength());

		ErrorCode = this.CheckError(packet, `WriteEndpoint`);

		if (ErrorCode) {
			log(`Failed to Write to Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}].`);
		}

		this.CloseHandle(Handle);

		return ErrorCode;
	}

	SendRGBData(RGBData?: any) {
		const InitialHeaderSize = 8;
		const HeaderSize = 4;
		let BytesSent = 0;

		if (this.config.IsLightingController) {
			RGBData.splice(0, 0, ...[this.DataTypes.LightingController, 0x00]);
		}

		let TotalBytes = RGBData.length;
		const InitialPacketSize = this.GetWriteLength() - InitialHeaderSize;

		this.WriteLighting(RGBData.length, RGBData.splice(0, InitialPacketSize));

		TotalBytes -= InitialPacketSize;
		BytesSent += InitialPacketSize;

		while (TotalBytes > 0) {
			const BytesToSend = Math.min(this.GetWriteLength() - HeaderSize, TotalBytes);
			this.StreamLighting(RGBData.splice(0, BytesToSend));

			TotalBytes -= BytesToSend;
			BytesSent += BytesToSend;
		}
	}

	WriteLighting(LedCount?: any, RGBData?: any) {
		const packet = [0x00, this.ConnectionType, this.CommandIds.writeEndpoint, 0x00];
		packet.push(...BinaryUtils.WriteInt32LittleEndian(LedCount));
		packet.push(...RGBData);

		hid.write(packet, this.GetWriteLength());

		const response = hid.read([0x00], this.GetReadLength());

		this.CheckError(response, 'WriteLighting');
	}

	StreamLighting(RGBData?: any) {
		const packet: any[] = [];
		packet[0x00] = 0x00;
		packet[0x01] = this.ConnectionType;
		packet[0x02] = this.CommandIds.streamEndpoint;
		packet[0x03] = 0x00;
		packet.push(...RGBData);

		hid.write(packet, this.GetWriteLength());

		const response = hid.read([0x00], this.GetReadLength());

		this.CheckError(response, 'StreamLighting');
	}

	SetMode(Mode?: any) {
		if (typeof Mode === 'string') {
			Mode = this.Modes[Mode];
		}

		let CurrentMode = this.FetchProperty(this.Properties.mode);

		this.CloseHandleIfOpen('Lighting');
		this.CloseHandleIfOpen('Background');
		this.CloseHandleIfOpen('Auxiliary');

		if (CurrentMode !== Mode) {
			log(`Setting Device Mode to ${this.Modes[Mode]}`);
			this.SetProperty(this.Properties.mode, Mode);
			CurrentMode = this.FetchProperty(this.Properties.mode);
			log(`Mode is now ${this.Modes[CurrentMode]}`);
		}
	}

	SetHWBrightness(Brightness?: any) {
		const HardwareBrightness = this.FetchProperty(this.Properties.brightness);

		if (HardwareBrightness !== Brightness) {
			log(`Hardware Level Brightness is ${HardwareBrightness / 10}%`);

			this.SetProperty(this.Properties.brightness, Brightness);

			this.ReadProperty(this.Properties.brightness);

			log(`Hardware Level Brightness is now ${this.FetchProperty(this.Properties.brightness) / 10}%`);
		}
	}

	SetAngleSnapping(AngleSnapping?: any) {
		const HardwareAngleSnap = this.FetchProperty(this.Properties.angleSnap);

		if (!!HardwareAngleSnap !== AngleSnapping) {
			log(`Device Angle Snapping is set to [${HardwareAngleSnap ? 'True' : 'False'}]`);

			this.SetProperty(this.Properties.angleSnap, AngleSnapping ? 1 : 0);

			const NewAngleSnap = this.FetchProperty(this.Properties.angleSnap);
			log(`Device Angle Snapping is now [${NewAngleSnap ? 'True' : 'False'}]`);
		}
	}

	FetchFanRPM() {
		if (fans.disabled()) {
			log('Fan Control is Disabled! Are you sure you want to try this?');

			return [];
		}

		const data = this.ReadFromEndpoint('Background', this.Endpoints.FanRPM, 0x06);

		if (data.length === 0) {
			this.log("Failed To Read Fan RPM's.");

			return [];
		}

		const FanSpeeds: any[] = [];

		if (data[4] !== 6 && data[5] !== 0) {
			log("Failed to get Fan RPM's");
		}

		const fanCount = data[6] ?? 0;
		this.log(`Device Reported [${fanCount}] Fan RPM's`);

		const fanSpeeds = data.slice(7, 7 + 2 * fanCount);

		for (let i = 0; i < fanCount; i++) {
			const rpmData = fanSpeeds.splice(0, 2);
			FanSpeeds[i] = BinaryUtils.ReadInt16LittleEndian(rpmData);
		}

		return FanSpeeds;
	}

	FetchFanStates() {
		const data = this.ReadFromEndpoint('Background', this.Endpoints.FanStates, 0x09);

		if (data.length === 0) {
			log(`CorsairProtocol: Failed To Read Fan States.`);

			return [];
		}

		if (data[4] !== 9 || data[5] !== 0) {
			log('Failed to get Fan Settings', { toFile: true });

			return [];
		}

		const FanCount = data[6] ?? 0;
		log(`CorsairProtocol: Device Reported [${FanCount}] Fans`);

		const FanData = data.slice(7, 7 + FanCount);

		return FanData;
	}

	SetFanType() {
		const FanCount = 7;

		const FanSettings = [this.DataTypes.FanTypes, 0x00, FanCount];

		for (let iIdx = 0; iIdx < FanCount; iIdx++) {
			FanSettings.push(0x01);
			FanSettings.push(iIdx === 0 ? 0x01 : this.FanTypes.QL);
		}

		this.WriteToEndpoint('Background', this.Endpoints.LedCount_4Pin, FanSettings);
	}

	SetFanSpeeds() {
		const FanCount = 6;
		const DefaultFanSpeed = 0x32;

		const FanSpeedData = [this.DataTypes.FanDuty, 0x00, FanCount];

		for (let FanId = 0; FanId < FanCount; FanId++) {
			const FanData = [FanId, 0x00, DefaultFanSpeed, 0x00];

			if (ConnectedFans.includes(FanId)) {
				const fanLevel = fans.level(FanControllerArray[FanId]);
				log(`Setting Fan ${FanId + 1} Level to ${fanLevel}%`);
				FanData[2] = fanLevel;
			}

			FanSpeedData.push(...FanData);
		}

		Corsair.WriteToEndpoint('Background', Corsair.Endpoints.FanSpeeds, FanSpeedData);
	}

	FetchTemperatures() {
		const data = this.ReadFromEndpoint('Background', this.Endpoints.TemperatureData, 0x10);

		if (data.length === 0) {
			log(`CorsairProtocol: Failed To Read Temperature Data.`);

			return [];
		}

		if (data[4] !== this.DataTypes.TemperatureProbes || data[5] !== 0) {
			log('Failed to get Temperature Data', { toFile: true });

			return [];
		}

		const ProbeTemps: any[] = [];
		const ProbeCount = data[6] ?? 0;
		this.log(`Device Reported [${ProbeCount}] Temperature Probes`);

		const TempValues = data.slice(7, 7 + 3 * ProbeCount);

		for (let i = 0; i < ProbeCount; i++) {
			const probe = TempValues.slice(i * 3 + 1, i * 3 + 3);
			const temp = BinaryUtils.ReadInt16LittleEndian(probe) / 10;

			ProbeTemps[i] = temp;
		}

		return ProbeTemps;
	}
}

const Corsair = new ModernCorsairProtocol(options);
