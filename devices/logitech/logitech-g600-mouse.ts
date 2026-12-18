import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'logitech/logitech-g600-mouse',
	name: 'Logitech G600 Mouse',
	vendor: 'logitech',
	kind: 'mouse',
	usb: [{ vid: 0x046d, pid: 0xc24a }],
	grid: [3, 3],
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
			values: ['Grid', 'Forced'],
			default: 'Grid',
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

const G600_RGB_WRITE = 0xf1;

const G600_FIXED_MODE = 0x00;

let savedDpi1;
const vLedNames = ['MouseWide'];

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

function sendColors(shutdown = false) {
	const packet: any[] = [];

	packet[0x00] = G600_RGB_WRITE;

	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];

	let col;

	if (shutdown) {
		col = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		col = hexToRgb(forcedColor);
	} else {
		col = leds.color(iX, iY);
	}

	packet[0x01] = col[0];
	packet[0x02] = col[1];
	packet[0x03] = col[2];

	packet[0x04] = G600_FIXED_MODE;

	packet[0x05] = 0x04;

	packet[0x06] = 0x00;
	packet[0x07] = 0x00;

	hid.sendReport(packet, 8);
}
export function render(): void {
	sendColors();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}
}

function setDpi(dpi?: any) {
	savedDpi1 = dpi;

	const packet: any[] = [];
	packet[0] = 0xf2;
	packet[1] = 0x02;
	packet[2] = 0x00;
	packet[3] = Math.round(dpi / 50);
	packet[4] = 0x00;
	hid.sendReport(packet, 8);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1 && endpoint.usage === 0x0080;
}

export function shutdown() {
	sendColors(true);
}
