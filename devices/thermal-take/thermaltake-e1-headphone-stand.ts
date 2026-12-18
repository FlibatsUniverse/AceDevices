import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'thermal-take/thermaltake-e1-headphone-stand',
	name: 'ThermalTake Argent E1 Headphone Stand',
	vendor: 'thermal-take',
	kind: 'headset',
	usb: [{ vid: 0x264a, pid: 0x8002 }],
	grid: [9, 11],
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

const vKeymap = [
	0x00, 0x08, 0x10, 0x18, 0x01, 0x09, 0x11, 0x19, 0x21, 0x02, 0x0a, 0x12, 0x1a, 0x20, 0x22, 0x03, 0x0b, 0x13, 0x1b,
	0x23, 0x04, 0x0c, 0x14, 0x1c, 0x24,
];
const vLedNames = [
	'Zone 1',
	'Zone 2',
	'Zone 3',
	'Zone 4',
	'Zone 5',
	'Zone 6',
	'Zone 7',
	'Zone 8',
	'Zone 9',
	'Zone 10',
	'Zone 11',
	'Zone 12',
	'Zone 13',
	'Logo',
	'Zone 15',
	'Zone 16',
	'Zone 17',
	'Zone 18',
	'Zone 19',
	'Zone 20',
	'Zone 21',
	'Zone 22',
	'Zone 23',
	'Zone 24',
	'Zone 25',
];
const vLedPositions = [
	[3, 0],
	[2, 0],
	[1, 0],
	[0, 2],
	[0, 3],
	[0, 4],
	[1, 5],
	[1, 6],
	[1, 7],
	[2, 8],
	[2, 9],
	[3, 10],
	[5, 10],
	[4, 7],
	[6, 9],
	[6, 8],
	[7, 7],
	[7, 6],
	[7, 5],
	[8, 4],
	[8, 3],
	[8, 2],
	[7, 0],
	[6, 0],
	[5, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.write([0x41, 0x03], 64);
	hid.write([0x12, 0x22], 64);
}

export function render(): void {
	sendColors(0, 0x0f);
	sendColors(0x0f, 0x0a);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors(0, 0x0f, '#000000');
		sendColors(0x0f, 0x0a, '#000000');
	} else {
		sendColors(0, 0x0f, shutdownColor);
		sendColors(0x0f, 0x0a, shutdownColor);
	}
}

function sendColors(startIdx?: any, count?: any, overrideColor?: any) {
	const ColorPacket = [0x00, 0xc0, 0x01];
	ColorPacket[3] = count;

	for (let iIdx = 0; iIdx < count; iIdx++) {
		const iLedIdx = iIdx * 4 + 5;
		const iKeyIdx = startIdx + iIdx;
		const iKeyPosX = vLedPositions[iKeyIdx][0];
		const iKeyPosY = vLedPositions[iKeyIdx][1];
		let color;

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iKeyPosX, iKeyPosY);
		}

		ColorPacket[iLedIdx] = vKeymap[iKeyIdx];
		ColorPacket[iLedIdx + 1] = color[0];
		ColorPacket[iLedIdx + 2] = color[1];
		ColorPacket[iLedIdx + 3] = color[2];
	}

	hid.write(ColorPacket, 65);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
