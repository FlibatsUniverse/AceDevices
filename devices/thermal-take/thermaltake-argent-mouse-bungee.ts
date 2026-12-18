import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'thermal-take/thermaltake-argent-mouse-bungee',
	name: 'ThermalTake Argent Mouse Bungee',
	vendor: 'thermal-take',
	kind: 'mouse',
	usb: [{ vid: 0x264a, pid: 0x8020 }],
	grid: [9, 9],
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
	'Null',
	'Logo',
	'Null 2 Electric Boogaloo',
];
const vLedPositions = [
	[4, 8],
	[3, 7],
	[2, 6],
	[1, 5],
	[2, 4],
	[3, 3],
	[4, 4],
	[5, 5],
	[6, 6],
	[5, 7],
	[4, 7],
	[4, 7],
	[4, 7],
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
	const packet = [0x00, 0xc0, 0x01, 0x0d, 0x00];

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

		const iLedIdx = 5 + iIdx * 4;
		packet[iLedIdx] = iIdx;
		packet[iLedIdx + 1] = color[0];
		packet[iLedIdx + 2] = color[1];
		packet[iLedIdx + 3] = color[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
