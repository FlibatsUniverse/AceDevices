import { razerCrc } from '../../lib/checksum';

export const manifest: Manifest = {
	id: 'razer/razer-chroma-hdk-lighting-controller',
	name: 'Razer Chroma HDK',
	vendor: 'razer',
	kind: 'controller',
	usb: [{ vid: 0x1532, pid: 0x0f09 }],
	grid: [20, 1],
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

const vLeds: any[] = [];
const LedsPerChannel = 16;

const ChannelArray = [
	{ Name: 'Channel 1', LedLimit: LedsPerChannel },
	{ Name: 'Channel 2', LedLimit: LedsPerChannel },
	{ Name: 'Channel 3', LedLimit: LedsPerChannel },
	{ Name: 'Channel 4', LedLimit: LedsPerChannel },
];

export function subdeviceController() {
	return true;
}

export function ledNames() {
	const return_value: any[] = [];

	for (let i = 0; i < vLeds.length; i++) {
		return_value.push(vLeds[i].Name);
	}

	return return_value;
}

export function ledPositions() {
	const return_value: any[] = [];

	for (let i = 0; i < vLeds.length; i++) {
		return_value.push(vLeds[i].Position);
	}

	return return_value;
}

function SetupChannels() {
	leds.setLimit(LedsPerChannel * (ChannelArray.length + 1));

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i].Name, ChannelArray[i].LedLimit);
	}
}

function SendChannel(Channel?: any, shutdown = false) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel].Name).ledCount;
	let RGBData: any[] = [];
	const componentChannel = leds.channel(ChannelArray[Channel].Name);

	if (shutdown) {
		RGBData = leds.colorArray(shutdownColor, ChannelLedCount, 'Inline');
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = LedsPerChannel;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel].Name, ChannelLedCount);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = leds.channel(ChannelArray[Channel].Name).getColors('Inline');
	}

	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x35;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[9] = 0x00;
	packet[10] = 0x00;
	packet[11] = Channel;
	packet[12] = 0x00;
	packet[13] = 0x0f;
	packet = packet.concat(RGBData);
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
}

export function init(): void {
	SetupChannels();
}

export function render(): void {
	for (let i = 0; i < 4; i++) {
		SendChannel(i);
	}
}

export function shutdown() {
	for (let i = 0; i < 4; i++) {
		SendChannel(i, true);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2 && endpoint.usage === 0x0002;
}
