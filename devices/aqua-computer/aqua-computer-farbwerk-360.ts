export const manifest: Manifest = {
	id: 'aqua-computer/aqua-computer-farbwerk-360',
	name: 'Aqua Computer Farbwerk 360',
	vendor: 'aqua-computer',
	kind: 'controller',
	usb: [{ vid: 0x0c70, pid: 0xf010 }],
	grid: [1, 1],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			group: 'lighting',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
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

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 360;

const ChannelArray = [
	['Channel 1', 90, 90],
	['Channel 2', 90, 90],
	['Channel 3', 90, 90],
	['Channel 4', 90, 90],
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

const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];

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
	for (let i = 0; i < ChannelArray.length; i++) {
		SendChannel(i);
		hid.pause(1);
	}
}

export function shutdown(SystemSuspending?: boolean) {
	for (let i = 0; i < ChannelArray.length; i++) {
		if (SystemSuspending) {
			SendChannel(i, '#000000');
			hid.pause(1);
		} else {
			SendChannel(i, shutdownColor);
			hid.pause(1);
		}
	}
}

function SendChannel(Channel?: any, overrideColor?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).ledCount;
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline', 'RBG');
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', 'RBG');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 90;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', 'RBG');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', 'RBG');
	}

	let offset = 0;
	let currPacket = 5;
	const shiftPackets = 4;

	const packet = new Array(365).fill(0);
	packet[0] = 0x0b;
	packet[1] = Channel;
	packet[2] = ChannelLedCount;

	for (let LedIdx = 0; LedIdx < ChannelLedCount; LedIdx++) {
		offset = (LedIdx == 0 ? -1 : 2) + LedIdx + shiftPackets;
		packet[currPacket] = RGBData[currPacket - offset];
		packet[currPacket + 1] = RGBData[currPacket + 1 - offset];
		packet[currPacket + 2] = RGBData[currPacket + 2 - offset];
		currPacket += shiftPackets;
	}

	hid.bulkTransfer(0x02, packet, 364);
}
