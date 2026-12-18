import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-chakram-x-mouse',
	name: 'ASUS Chakram X',
	vendor: 'asus',
	kind: 'mouse',
	usb: [{ vid: 0x0b05, pid: 0x1a1a }],
	grid: [3, 4],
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

const vKeyNames = ['Scroll Wheel', 'Logo', 'Front Zone', 'Front Zone 2', 'Front Zone 3'];

const vKeyPositions = [
	[1, 1],
	[1, 3],
	[0, 0],
	[1, 0],
	[2, 0],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {}

export function render(): void {
	sendColors(4, 5);
	sendColors(5, 0);
}

export function shutdown(SystemSuspending?: boolean) {
	const color = SystemSuspending ? '#000000' : shutdownColor;
	sendColors(4, 5, color);
	sendColors(5, 0, color);
}

function sendColors(zone?: any, zone2?: any, overrideColor?: any) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x51;
	packet[2] = 0x29;
	packet[3] = zone;
	packet[4] = 0x00;
	packet[5] = zone2;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		var color;

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		packet[iIdx * 3 + 6] = color[0];
		packet[iIdx * 3 + 6 + 1] = color[1];
		packet[iIdx * 3 + 6 + 2] = color[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
