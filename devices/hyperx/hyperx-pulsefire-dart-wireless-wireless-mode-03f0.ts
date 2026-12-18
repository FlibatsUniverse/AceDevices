import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/hyperx-pulsefire-dart-wireless-wireless-mode-03f0',
	name: 'HyperX PulseFire Dart Wireless Mode',
	vendor: 'hyperx',
	kind: 'mouse',
	usb: [{ vid: 0x03f0, pid: 0x068e }],
	grid: [3, 3],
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
			step: '50',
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

const vLedNames = ['Logo', 'Scroll'];

const vLedPositions = [
	[1, 2],
	[1, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	if (DpiControl) {
		setDpi(dpi1);
	}
}

export function render(): void {
	sendColors(0);
	sendColors(16);
}

export function shutdown() {
	sendColors(16, true);
	sendColors(0, true);
}

export function ondpi1Changed() {
	setDpi(dpi1);
}

function setDpi(dpi?: any) {
	const packet = [0x00, 0xd3, 0x02, 0x00, 0x02, Math.round(dpi / 50)];
	hid.write(packet, 65);
}

function sendColors(zoneId?: any, shutdown = false) {
	const packet = [0x00, 0xd2, zoneId, 0x00, 0x08];

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iX = vLedPositions[zoneId / 16][0];
		const iY = vLedPositions[zoneId / 16][1];

		var color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iX, iY);
		}

		packet[0x05 + iIdx * 3] = color[0];
		packet[0x06 + iIdx * 3] = color[1];
		packet[0x07 + iIdx * 3] = color[2];
	}

	packet[11] = 0x64;

	hid.write(packet, 65);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
