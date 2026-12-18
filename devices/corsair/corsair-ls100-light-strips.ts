export const manifest: Manifest = {
	id: 'corsair/corsair-ls100-light-strips',
	name: 'Corsair LS100 Light Strips',
	vendor: 'corsair',
	kind: 'controller',
	usb: [{ vid: 0x1b1c, pid: 0x0c1e }],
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
			default: 'true',
			tooltip: 'This is required for Arduino Based Models. Enabling will lower frame rate on Official Corsair Models.',
		},
	],
};

declare let LightingMode: any;
declare let forcedColor: any;
declare let ArduinoCompatibilityMode: any;

const BrightnessLimiter = 0.5;
const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];

export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 196;

const ChannelArray = [
	['Channel 1', 138],
	['Channel 2', 138],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

export function init(): void {
	SetupChannels();
}

export function shutdown() {
	CorsairLightingController.SetChannelToHardwareMode(0);
	CorsairLightingController.SetChannelToHardwareMode(1);
}

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

function SendChannel(Channel?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let ColorData: any[] = [];

	if (LightingMode === 'Forced') {
		ColorData = leds.colorArray(forcedColor, ChannelLedCount, 'Seperate');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 120;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		ColorData = leds.colorArray(pulseColor, ChannelLedCount, 'Seperate');
	} else {
		ColorData = leds.channel(ChannelArray[Channel][0]).getColors('Seperate');
	}

	ColorData[0] = ColorData[0].map((x) => Math.floor(x * BrightnessLimiter));
	ColorData[1] = ColorData[1].map((x) => Math.floor(x * BrightnessLimiter));
	ColorData[2] = ColorData[2].map((x) => Math.floor(x * BrightnessLimiter));

	CorsairLightingController.SetDirectColors(Channel, ColorData);
}

export function render(): void {
	if (!ArduinoCompatibilityMode) {
		hid.clearReadBuffer();
	}

	SendChannel(0);
	hid.pause(1);

	SendChannel(1);
	hid.pause(1);

	CorsairLightingController.CommitColors();
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0 || endpoint.interface === 2;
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

		let TotalLedCount = RGBData[0].length >= 138 ? 138 : RGBData[0].length;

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
