export const manifest: Manifest = {
	id: 'corsair/corsair-lt100-lighting-tower',
	name: 'Corsair LT100 Lighting Tower Controller',
	vendor: 'corsair',
	kind: 'controller',
	usb: [{ vid: 0x1b1c, pid: 0x0c23 }],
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

const BrightnessLimiter = 0.5;
const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];

const CORSAIR_LIGHTING_CONTROLLER_STREAM = 0x32;
const CORSAIR_LIGHTING_CONTROLLER_COMMIT = 0x33;
const CORSAIR_LIGHTING_CONTROLLER_START = 0x34;

const CORSAIR_LIGHTING_CONTROLLER_MODE = 0x38;

const CORSAIR_HARDWARE_MODE = 0x01;
const CORSAIR_SOFTWARE_MODE = 0x02;

export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 108;

const ChannelArray = [['Channel 1', 108]];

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
	const packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_MODE, 0x00, CORSAIR_HARDWARE_MODE];
	hid.write(packet, 65);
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
		ChannelLedCount = 27 * 4;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		ColorData = leds.colorArray(pulseColor, ChannelLedCount, 'Seperate');
	} else {
		ColorData = leds.channel(ChannelArray[Channel][0]).getColors('Seperate');
	}

	const RedChannelData = ColorData[0].map((x) => x * BrightnessLimiter);
	const GreenChannelData = ColorData[1].map((x) => x * BrightnessLimiter);
	const BlueChannelData = ColorData[2].map((x) => x * BrightnessLimiter);

	InitChannel(Channel);
	channelStart(Channel);

	let ledsSent = 0;
	ChannelLedCount = ChannelLedCount >= 204 ? 204 : ChannelLedCount;

	while (ChannelLedCount > 0) {
		const ledsToSend = ChannelLedCount >= 50 ? 50 : ChannelLedCount;

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 0, RedChannelData.splice(0, ledsToSend), Channel);

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 1, GreenChannelData.splice(0, ledsToSend), Channel);

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 2, BlueChannelData.splice(0, ledsToSend), Channel);

		ledsSent += ledsToSend;
		ChannelLedCount -= ledsToSend;
	}
}

export function render(): void {
	SendChannel(0);
	hid.pause(1);

	SubmitLightingColors();
}

function InitChannel(channel?: any) {
	const packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_MODE, channel, CORSAIR_SOFTWARE_MODE];

	hid.write(packet, 65);
	hid.read(packet, 17);
}

function StreamLightingPacketChanneled(start?: any, count?: any, colorChannel?: any, data?: any, channel?: any) {
	let packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_STREAM, channel, start, count, colorChannel];
	packet = packet.concat(data);

	hid.write(packet, 65);
	hid.read(packet, 17);
}

function channelStart(channel?: any) {
	const packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_START, channel];

	hid.write(packet, 65);
	hid.read(packet, 17);
}

function SubmitLightingColors() {
	const packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_COMMIT, 0xff];

	hid.write(packet, 65);
	hid.read(packet, 17);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
