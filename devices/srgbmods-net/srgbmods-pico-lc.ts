export const manifest: Manifest = {
	id: 'srgbmods-net/srgbmods-pico-lc',
	name: 'SRGBmods Pico LC',
	vendor: 'srgbmods-net',
	kind: 'controller',
	usb: [{ vid: 0x16d0, pid: 0x1123 }],
	grid: [1, 1],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '000000',
		},
		{
			property: 'LightingMode',
			label: 'Lighting Mode',
			type: 'combobox',
			values: ['Canvas', 'Forced'],
			default: 'Canvas',
		},
		{
			property: 'forcedColor',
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

const DeviceMaxLedLimit = 1024;
const ChannelArray = [
	['Channel 1', 512],
	['Channel 2', 512],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];
const MaxLedsInPacket = 20;

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	const packet = new Array(65).fill(0);
	packet[2] = 0x01;
	hid.write(packet, 65);
	SetupChannels();
	log('Pico LC is EOL (end of life)! Please consider upgrading to LC v1 - srgbmods.net');
	host.notify(`Pico LC is EOL (end of life)!`, `Please consider upgrading to LC v1 - srgbmods.net`, 1);
}

export function render(): void {
	for (let i = 0; i < ChannelArray.length; i++) {
		SendChannel(i);
	}

	hid.pause(1);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		for (let i = 0; i < ChannelArray.length; i++) {
			SendChannel(i, '#000000');
		}

		hid.pause(1);
	} else {
		for (let i = 0; i < ChannelArray.length; i++) {
			SendChannel(i, shutdownColor);
		}

		hid.pause(1);
	}
}

function SendChannel(Channel?: any, overrideColor?: any) {
	let ChannelLedCount =
		leds.channel(ChannelArray[Channel][0]).ledCount > ChannelArray[Channel][1]
			? ChannelArray[Channel][1]
			: leds.channel(ChannelArray[Channel][0]).ledCount;
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline');
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 90;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline');
	}

	const NumPackets = Math.ceil(ChannelLedCount / MaxLedsInPacket);

	for (let CurrPacket = 1; CurrPacket <= NumPackets; CurrPacket++) {
		let packet = [0x00, CurrPacket, 0x00, NumPackets, Channel + 1];
		packet = packet.concat(RGBData.splice(0, 60));
		hid.write(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
