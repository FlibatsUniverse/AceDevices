import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-mm800-rgb-polaris-mousepad',
	name: 'Corsair MM800 RGB Polaris',
	vendor: 'corsair',
	kind: 'mousepad',
	usb: [{ vid: 0x1b1c, pid: 0x1b3b }],
	grid: [8, 8],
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
const CORSAIR_COMMAND_WRITE = 0x07;

const CORSAIR_PROPERTY_LIGHTING_CONTROL = 0x05;

const CORSAIR_LIGHTING_CONTROL_SOFTWARE = 0x02;

const CORSAIR_PROPERTY_SPECIAL_FUNCTION = 0x04;

export function init(): void {
	const packet2: any[] = [];
	packet2[0x00] = 0x00;
	packet2[0x01] = CORSAIR_COMMAND_WRITE;
	packet2[0x02] = CORSAIR_PROPERTY_LIGHTING_CONTROL;
	packet2[0x03] = CORSAIR_LIGHTING_CONTROL_SOFTWARE;

	packet2[0x05] = 0x01;

	hid.write(packet2, 65);

	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_SPECIAL_FUNCTION;
	packet[0x03] = CORSAIR_LIGHTING_CONTROL_SOFTWARE;
	packet[0x05] = 0x00;
	hid.write(packet, 65);

	const packet1: any[] = [];
	packet1[0x00] = 0x00;
	packet1[0x01] = 0x07;
	packet1[0x02] = 0x22;
	packet1[0x03] = 0x14;
}

export function shutdown() {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x07;
	packet[0x02] = 0x22;
	packet[0x03] = 0x14;
	packet[0x04] = 0x00;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		packet[0x05 + iIdx * 3] = 255;
		packet[0x06 + iIdx * 3] = 0;
		packet[0x07 + iIdx * 3] = 0;
	}

	hid.write(packet, 65);
}

const vKeyNames = [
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
];

var vKeyPositions = [
	[7, 0],
	[7, 2],
	[7, 4],
	[7, 6],
	[7, 7],
	[6, 7],
	[5, 7],
	[4, 7],
	[3, 7],
	[2, 7],
	[1, 7],
	[1, 5],
	[1, 3],
	[1, 2],
	[1, 0],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x07;
	packet[0x02] = 0x22;
	packet[0x03] = 0x14;
	packet[0x04] = 0x00;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		var mxPxColor;

		if (shutdown) {
			mxPxColor = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		packet[0x05 + iIdx * 3] = mxPxColor[0];
		packet[0x06 + iIdx * 3] = mxPxColor[1];
		packet[0x07 + iIdx * 3] = mxPxColor[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
