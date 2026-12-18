export const manifest: Manifest = {
	id: 'zalman/zalman-zsync',
	name: 'Zalman ZSYNC',
	vendor: 'zalman',
	kind: 'other',
	usb: [{ vid: 0x1c57, pid: 0x7ed0 }],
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

const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];

const CORSAIR_LIGHTING_CONTROLLER_STREAM = 0x32;
const CORSAIR_LIGHTING_CONTROLLER_COMMIT = 0x33;
const CORSAIR_LIGHTING_CONTROLLER_MODE = 0x38;

const CORSAIR_HARDWARE_MODE = 0x01;
const CORSAIR_SOFTWARE_MODE = 0x02;
export function subdeviceController() {
	return true;
}
const DeviceMaxLedLimit = 192;

const ChannelArray = [
	['Channel 1', 40, 24],
	['Channel 2', 40, 24],
	['Channel 3', 40, 24],
	['Channel 4', 40, 24],
	['Channel 5', 40, 24],
	['Channel 6', 40, 24],
	['Channel 7', 40, 24],
	['Channel 8', 40, 24],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		const channelInfo = ChannelArray[i];

		if (channelInfo) {
			leds.addChannel(...channelInfo);
		}
	}
}

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	SetupChannels();
}

export function render(): void {
	for (let Channel = 0; Channel < 8; Channel++) {
		SendChannel(Channel);
	}

	SubmitLightingColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		for (let Channel = 0; Channel < 8; Channel++) {
			SendChannel(Channel, '#000000');
		}

		SubmitLightingColors();
	} else {
		for (let Channel = 0; Channel < 8; Channel++) {
			hid.write([0x00, CORSAIR_LIGHTING_CONTROLLER_MODE, Channel, CORSAIR_HARDWARE_MODE], 65);
		}
	}
}

function SendChannel(Channel?: any, overrideColor?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let ColorData: any[] = [];

	if (overrideColor) {
		ColorData = leds.colorArray(overrideColor, ChannelLedCount, 'Seperate');
	} else if (LightingMode === 'Forced') {
		ColorData = leds.colorArray(forcedColor, ChannelLedCount, 'Seperate');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 40;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		ColorData = leds.colorArray(pulseColor, ChannelLedCount, 'Seperate');
	} else {
		ColorData = leds.channel(ChannelArray[Channel][0]).getColors('Seperate');
	}

	const RedChannelData = ColorData[0];
	const GreenChannelData = ColorData[1];
	const BlueChannelData = ColorData[2];

	InitChannel(Channel);

	let ledsSent = 0;
	ChannelLedCount = ChannelLedCount >= 40 ? 40 : ChannelLedCount;

	while (ChannelLedCount > 0) {
		const ledsToSend = ChannelLedCount >= 50 ? 50 : ChannelLedCount;

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 0, RedChannelData.splice(0, ledsToSend), Channel);

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 1, GreenChannelData.splice(0, ledsToSend), Channel);

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 2, BlueChannelData.splice(0, ledsToSend), Channel);

		ledsSent += ledsToSend;
		ChannelLedCount -= ledsToSend;
	}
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

function SubmitLightingColors() {
	const packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_COMMIT, 0xff];

	hid.write(packet, 65);
	hid.read(packet, 17);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0 || endpoint.interface === 2;
}
