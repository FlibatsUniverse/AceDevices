import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-rog-pugio-i-mouse',
	name: 'ROG PUGIO',
	vendor: 'asus',
	kind: 'mouse',
	usb: [{ vid: 0x0b05, pid: 0x1846 }],
	grid: [7, 8],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			group: 'lighting',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '009bde',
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
			default: '009bde',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

let vKeyNames = ['Scroll Wheel', 'Logo', 'Underglow'];

let vKeyPositions = [
	[3, 0],
	[3, 5],
	[3, 6],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {}

export function render(): void {
	sendColors(0);
	sendColors(1);
	sendColors(2);
}

export function shutdown(SystemSuspending?: boolean) {
	const color = SystemSuspending ? '#000000' : shutdownColor;
	for (let zone = 0; zone < 3; zone++) {
		sendColors(zone, color);
	}
}

function sendColors(zone?: any, overrideColor?: any) {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x51;
	packet[2] = 0x28;
	packet[3] = zone;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x04;

	let iPxX = vKeyPositions[zone][0];
	let iPxY = vKeyPositions[zone][1];
	let col;

	if (overrideColor) {
		col = hexToRgb(overrideColor);
	} else if (LightingMode === 'Forced') {
		col = hexToRgb(forcedColor);
	} else {
		col = leds.color(iPxX, iPxY);
	}

	packet[7] = col[0];
	packet[8] = col[1];
	packet[9] = col[2];

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
