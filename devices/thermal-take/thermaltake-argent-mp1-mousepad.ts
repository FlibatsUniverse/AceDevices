import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'thermal-take/thermaltake-argent-mp1-mousepad',
	name: 'ThermalTake Argent MP1 Mousepad',
	vendor: 'thermal-take',
	kind: 'mousepad',
	usb: [{ vid: 0x264a, pid: 0x9011 }],
	grid: [11, 11],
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

const vKeymap = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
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
	'Zone 14',
	'Zone 15',
	'Zone 16',
	'Zone 17',
	'Zone 18',
	'Zone 19',
	'Zone 20',
];
const vLedPositions = [
	[4, 0],
	[2, 0],
	[0, 0],
	[0, 2],
	[0, 4],
	[0, 6],
	[0, 8],
	[0, 10],
	[2, 10],
	[4, 10],
	[6, 10],
	[8, 10],
	[10, 10],
	[10, 8],
	[10, 6],
	[10, 4],
	[10, 2],
	[10, 0],
	[8, 0],
	[6, 0],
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
	sendColors(0, 15);
	sendColors(0x0f, 5);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors(0, 15, '#000000');
		sendColors(0x0f, 5, '#000000');
	} else {
		sendColors(0, 15, shutdownColor);
		sendColors(0x0f, 5, shutdownColor);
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
		var color;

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
