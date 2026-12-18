export const manifest: Manifest = {
	id: 'corsair/corsair-lighting-node-pro',
	name: 'Corsair Lighting Node Pro ',
	vendor: 'corsair',
	kind: 'controller',
	usb: [{ vid: 0x1b1c, pid: 0x0c0b }],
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
			property: 'ArduinoCompatibilityMode',
			group: '',
			label: 'Arduino Compatibility Mode',
			type: 'boolean',
			default: 'false',
			tooltip: 'This is required for Arduino Based Models. Enabling will lower frame rate on Official Corsair Models.',
		},
	],
};

declare let LightingMode: any;
declare let forcedColor: any;
declare let ArduinoCompatibilityMode: any;

export function ledNames() {
	return [];
}
export function ledPositions() {
	return [];
}

export function subdeviceController() {
	return true;
}

const ChannelArray = [
	['Channel 1', 204, 120],
	['Channel 2', 204, 120],
];

const DeviceMaxLedLimit = 204;

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		const channelInfo = ChannelArray[i];

		if (channelInfo) {
			leds.addChannel(...channelInfo);
		}
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0 || endpoint.interface === 2;
}

export function init(): void {
	SetupChannels();

	CorsairLightingController.FetchFirmwareVersion();
}

export function render(): void {
	hid.clearReadBuffer();

	SendChannel(0);
	hid.pause(1);

	SendChannel(1);
	hid.pause(1);

	CorsairLightingController.CommitColors();
}

export function shutdown() {
	CorsairLightingController.SetChannelToHardwareMode(0);
	CorsairLightingController.SetChannelToHardwareMode(1);
}

function SendChannel(Channel?: any) {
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

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		ColorData = leds.colorArray(pulseColor, ChannelLedCount, 'Separate');
	} else {
		ColorData = componentChannel.getColors('Separate');
	}

	CorsairLightingController.SetDirectColors(Channel, ColorData);
}

class CorsairLightingControllerProtocol {
	[key: string]: any;
	static [key: string]: any;
	constructor() {
		this.writeLength = 65;
		this.readLength = 17;

		this.modes = {
			hardware: 1,
			software: 2,
		};

		this.commandIds = {
			firmware: 0x02,
			directColors: 0x032,
			commit: 0x33,
			startDirect: 0x34,
			reset: 0x37,
			mode: 0x38,
		};
	}

	FetchFirmwareVersion() {
		const packet = [0x00, this.commandIds.firmware];
		hid.clearReadBuffer();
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
		this.SafeRead();
	}

	SetDirectColors(ChannelId?: any, RGBData?: any) {
		this.SetChannelToSoftwareMode(ChannelId);

		if (ArduinoCompatibilityMode) {
			this.StartDirectColorSend(ChannelId);
		}

		let ledsSent = 0;

		let TotalLedCount = RGBData[0].length >= 204 ? 204 : RGBData[0].length;

		while (TotalLedCount > 0) {
			const ledsToSend = TotalLedCount >= 50 ? 50 : TotalLedCount;

			this.StreamDirectColors(ledsSent, ledsToSend, 0, RGBData[0].splice(0, ledsToSend), ChannelId);

			this.StreamDirectColors(ledsSent, ledsToSend, 1, RGBData[1].splice(0, ledsToSend), ChannelId);

			this.StreamDirectColors(ledsSent, ledsToSend, 2, RGBData[2].splice(0, ledsToSend), ChannelId);

			ledsSent += ledsToSend;
			TotalLedCount -= ledsToSend;
		}
	}
	StartDirectColorSend(ChannelId?: any) {
		const packet = [0x00, this.commandIds.startDirect, ChannelId];

		hid.write(packet, this.writeLength);
		this.SafeRead();
	}
	StreamDirectColors(startIdx?: any, count?: any, colorChannelid?: any, data?: any, channelId?: any) {
		let packet = [0x00, this.commandIds.directColors, channelId, startIdx, count, colorChannelid];
		packet = packet.concat(data);

		hid.write(packet, this.writeLength);
		this.SafeRead();
	}
	CommitColors() {
		const packet = [0x00, this.commandIds.commit, 0xff];

		hid.write(packet, this.writeLength);
		this.SafeRead();
	}

	SafeRead() {
		if (ArduinoCompatibilityMode) {
			return hid.read([0x00], 17);
		}

		return hid.read([0x00], 17, 0);
	}
}
const CorsairLightingController = new CorsairLightingControllerProtocol();
