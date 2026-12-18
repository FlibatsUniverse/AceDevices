import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-m55-mouse',
	name: 'Corsair M55 Mouse',
	vendor: 'corsair',
	kind: 'mouse',
	usb: [{ vid: 0x1b1c, pid: 0x1b70 }],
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

let savedDpi1;
const vLedNames = ['DPI Zone', 'Logo Zone'];
const vLedPositions = [
	[1, 0],
	[1, 1],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	EnableSoftwareControl();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}
}

export function render(): void {
	sendColors();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}
}

export function shutdown() {
	sendColors(true);
	ReturnToHardwareControl();
}

function EnableSoftwareControl() {
	hid.write([0x00, 0x08, 0x01, 0x03, 0x00, 0x02], 65);
	hid.write([0x00, 0x08, 0x0d, 0x00, 0x02], 65);
	hid.write([0x00, 0x08, 0x06, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01], 65);
	hid.write([0x00, 0x08, 0x0d, 0x00, 0x01], 65);

	if (DpiControl) {
		setDpi(dpi1);
	}
}

function ReturnToHardwareControl() {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 0x01;
	packet[0x03] = 0x03;
	packet[0x04] = 0x00;
	packet[0x05] = 0x01;
	hid.write(packet, 65);
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 0x06;
	packet[0x03] = 0x00;
	packet[0x04] = 0x06;
	packet[0x05] = 0x00;
	packet[0x06] = 0x00;
	packet[0x07] = 0x00;

	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];

	const iX2 = vLedPositions[1][0];
	const iY2 = vLedPositions[1][1];

	let col;
	let col2;

	if (shutdown) {
		col = hexToRgb(shutdownColor);
		col2 = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		col = hexToRgb(forcedColor);
		col2 = hexToRgb(forcedColor);
	} else {
		col = leds.color(iX, iY);
		col2 = leds.color(iX2, iY2);
	}

	packet[0x08] = col[0];
	packet[0x09] = col2[0];
	packet[10] = col[1];
	packet[11] = col2[1];
	packet[12] = col[2];
	packet[13] = col2[2];
	hid.write(packet, 65);
	hid.pause(1);
}

function setDpi(dpi?: any) {
	savedDpi1 = dpi;

	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x08;
	packet[2] = 0x01;
	packet[3] = 0x20;
	packet[4] = 0x00;
	packet[5] = dpi % 256;
	packet[6] = Math.floor(dpi / 256);
	hid.write(packet, 65);
}
export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
