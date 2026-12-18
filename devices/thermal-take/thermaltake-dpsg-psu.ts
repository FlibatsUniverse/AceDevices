import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'thermal-take/thermaltake-dpsg-psu',
	name: 'ThermalTake DPSG PSU',
	vendor: 'thermal-take',
	kind: 'other',
	usb: [{ vid: 0x264a, pid: 0x2329 }],
	grid: [7, 7],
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
];
const vLedPositions = [
	[1, 2],
	[0, 3],
	[1, 4],
	[2, 5],
	[3, 6],
	[4, 5],
	[5, 4],
	[6, 3],
	[5, 2],
	[4, 1],
	[3, 0],
	[2, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.write([0x00, 0xfe, 0x31], 64);
}

export function render(): void {
	sendColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendColors(shutdownColor);
	}
}

function sendColors(overrideColor?: any) {
	const packet = [0x00, 0x30, 0x42, 0x18];

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let color;

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iLedIdx = 4 + iIdx * 3;
		packet[iLedIdx] = color[1];
		packet[iLedIdx + 1] = color[0];
		packet[iLedIdx + 2] = color[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
