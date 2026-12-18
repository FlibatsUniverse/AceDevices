import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-hanbo-cooler',
	name: 'Razer Hanbo AIO',
	vendor: 'razer',
	kind: 'cooler',
	usb: [{ vid: 0x1532, pid: 0x0f35 }],
	grid: [8, 10],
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

const vLedNames = [
	'LED 1',
	'LED 2',
	'LED 3',
	'LED 4',
	'LED 5',
	'LED 6',
	'LED 7',
	'LED 8',
	'LED 9',
	'LED 10',
	'LED 11',
	'LED 12',
	'LED 13',
	'LED 14',
	'LED 15',
	'LED 16',
];
const vLedPositions = [
	[2, 6],
	[4, 6],
	[1, 5],
	[2, 1],
	[1, 2],
	[0, 3],
	[1, 4],
	[2, 7],
	[3, 7],
	[4, 9],
	[5, 8],
	[6, 7],
	[6, 5],
	[7, 3],
	[6, 2],
	[5, 1],
];

const DeviceMaxLedLimit = 18 * 3;

const ChannelArray = [
	['Channel 1', 18, 18],
	['Channel 2', 18, 18],
	['Channel 3', 18, 18],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.write([0x00, 0x80, 0x01, 0x00, 0x01], 64);
	hid.write([0x00, 0x80, 0x01, 0x01, 0x01], 64);
	hid.write([0x00, 0x70, 0x01, 0x01, 0x64], 64);
	hid.write([0x00, 0x70, 0x01, 0x00, 0x64], 64);
	SetupChannels();
}

export function render(): void {
	grabColors();
	SendChannel(0);
	SendChannel(1);
	SendChannel(2);
}

export function shutdown() {}

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

function grabColors(shutdown = false) {
	let packet = [0x00, 0x32, 0x01, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00];
	const RGBData: any[] = [];

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}
		const iLedIdx = iIdx * 3;
		RGBData[iLedIdx] = col[1];
		RGBData[iLedIdx + 1] = col[0];
		RGBData[iLedIdx + 2] = col[2];
	}

	packet = packet.concat(RGBData);
	hid.write(packet, 64);
}

function SendChannel(Channel?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).ledCount;
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', 'GRB');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 18;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', 'GRB');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', 'GRB');
	}

	let packet = [0x00, 0x40, 0x01, 0x07, 0x00, 0x00, 0x00, 0x00, Channel + 1];
	packet = packet.concat(RGBData);
	hid.write(packet, 64);
}

export function match(endpoint: HidEndpoint) {
	return (
		(endpoint.interface === -1 || endpoint.interface === 0) &&
		endpoint.usage === 0x0001 &&
		endpoint.usage_page === 0xff00
	);
}
