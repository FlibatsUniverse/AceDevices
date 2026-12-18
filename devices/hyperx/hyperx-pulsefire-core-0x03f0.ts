import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/hyperx-pulsefire-core-0x03f0',
	name: 'HyperX PulseFire Core',
	vendor: 'hyperx',
	kind: 'mouse',
	usb: [{ vid: 0x03f0, pid: 0x0d8f }],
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

const vLedNames = ['Logo'];

const vLedPositions = [[1, 1]];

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
	sendColors();
}

export function shutdown() {
	sendColors(true);
}

export function ondpi1Changed() {
	setDpi(dpi1);
}

function setDpi(dpi?: any) {
	const packet = [0x00, 0xd3, 0x02, 0x00, 0x02, Math.round(dpi / 50)];
	hid.write(packet, 65);
}

function sendColors(shutdown = false) {
	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];

	let color;

	if (shutdown) {
		color = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iX, iY);
	}
	const packet = [0x07, 0x0a, color[0], color[1], color[2]];
	packet[0x08] = 0xff;
	hid.sendReport(packet, 264);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1 && endpoint.usage === 0x0001 && endpoint.usage_page == 0xff01;
}
