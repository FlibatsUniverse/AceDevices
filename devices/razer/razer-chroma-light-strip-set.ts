import { razerCrc } from '../../lib/checksum';

export const manifest: Manifest = {
	id: 'razer/razer-chroma-light-strip-set',
	name: 'Razer Chroma Light Strip Set',
	vendor: 'razer',
	kind: 'controller',
	usb: [{ vid: 0x1532, pid: 0x0f2c }],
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

const vLedNames: any[] = [];
const vLedPositions: any[] = [];
export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 240;

const ChannelArray = [
	['Channel 1', 120],
	['Channel 2', 120],
	['Channel 3', 120],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.setEndpoint(0, 1, 0x000c, 0);

	const packet = new Array(91).fill(0);

	packet[2] = 0x1f;
	packet[6] = 0x01;
	packet[8] = 0x37;
	packet[9] = 0x01;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);

	packet[2] = 0x9f;
	packet[6] = 0x02;
	packet[8] = 0x47;
	packet[10] = 0x01;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);

	packet[2] = 0x1f;
	packet[8] = 0x84;
	packet[9] = 0x00;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);

	packet[8] = 0x04;
	packet[9] = 0x03;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);

	hid.setEndpoint(1, 1, 0x000c, 0);

	SetupChannels();
}

export function shutdown() {
	hid.setEndpoint(0, 1, 0x000c, 0);

	const packet = new Array(91).fill(0);

	packet[2] = 0x1f;
	packet[6] = 0x01;
	packet[8] = 0x37;
	packet[9] = 0x00;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
}

function SendChannel(Channel?: any, shutdown = false) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).ledCount;
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (shutdown) {
		RGBData = leds.colorArray(shutdownColor, ChannelLedCount, 'Inline');
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 80;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline');
	}

	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = Channel == 2 ? 0x84 : 0x04;
	packet[2] = Channel;
	packet[3] = Channel;
	packet[4] = 0x00;
	packet[5] = ChannelLedCount - 1;
	packet = packet.concat(RGBData);
	hid.sendReport(packet, 381);
	hid.pause(10);
}

export function render(): void {
	for (let i = 0; i < ChannelArray.length; i++) {
		SendChannel(i);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1 || endpoint.interface === 0;
}
