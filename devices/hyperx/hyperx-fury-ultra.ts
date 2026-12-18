import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/hyperx-fury-ultra',
	name: 'HyperX Fury Ultra',
	vendor: 'hyperx',
	kind: 'mousepad',
	usb: [{ vid: 0x0951, pid: 0x1705 }],
	grid: [8, 8],
	conflicts: ['NGenuity2.exe'],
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
		{
			property: 'DpiControl',
			group: 'mouse',
			label: 'Enable Dpi Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI',
			type: 'number',
			min: '200',
			max: '12400',
			default: '800',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;

const vLedNames = [
	'Led 1',
	'Led 2',
	'Led 3',
	'Led 4',
	'Led 5',
	'Led 6',
	'Led 7',
	'Led 8',
	'Led 9',
	'Led 10',
	'Led 11',
	'Led 12',
	'Led 13',
	'Led 14',
	'Led 15',
	'Led 16',
	'Led 17',
	'Led 18',
	'Led 19',
	'Led 20',
];

const vLedPositions = [
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],

	[1, 0],
	[2, 0],
	[6, 0],
	[7, 0],
	[0, 1],
	[7, 1],
	[0, 2],
	[7, 2],
	[0, 3],
	[7, 3],
	[0, 4],
	[2, 4],
	[4, 4],
	[6, 4],
	[7, 4],
];

const vKeymap = [
	15, 16, 17, 18, 19,

	13, 14, 0, 1, 12, 2, 11, 3, 10, 4, 9, 8, 7, 6, 5,
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	sendColor();
}

export function shutdown() {
	sendColor(true);
}

function StartPacket() {
	hid.sendReport([0x00, 0x04, 0xf2, 0x00, 0x01], 65);
}

function sendColor(shutdown = false) {
	StartPacket();

	const red = [168];
	const green = [168];
	const blue = [168];

	for (let iIdx = 0; iIdx < vKeymap.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];

		var color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		red[vKeymap[iIdx]] = color[0];
		green[vKeymap[iIdx]] = color[1];
		blue[vKeymap[iIdx]] = color[2];
	}

	const packet: any[] = [];
	packet[0x00] = 0x00;

	let TotalkeyCount = 128;
	let sentKeys = 0;

	while (TotalkeyCount > 0) {
		const keys = TotalkeyCount >= 16 ? 16 : TotalkeyCount;

		for (let idx = 0; idx < keys; idx++) {
			packet[idx * 4 + 1] = 0x81;
			packet[idx * 4 + 2] = red[sentKeys];
			packet[idx * 4 + 3] = green[sentKeys];
			packet[idx * 4 + 4] = blue[sentKeys];
			TotalkeyCount--;
			sentKeys++;
		}

		hid.sendReport(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
