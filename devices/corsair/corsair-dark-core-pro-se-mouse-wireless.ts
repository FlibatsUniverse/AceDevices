import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-dark-core-pro-se-mouse-wireless',
	name: 'Corsair Dark Core RGB Pro SE Wireless Mode',
	vendor: 'corsair',
	kind: 'mouse',
	usb: [
		{ vid: 0x1b1c, pid: 0x1ba6 },
		{ vid: 0x1b1c, pid: 0x1b7f },
	],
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
			max: '18000',
			default: '800',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;

const vLedNames = [
	'Scroll Wheel',
	'Side Led 1',
	'Side Led 2',
	'Side Led 3',
	'Side Led 4',
	'Side Led 5',
	'logo',
	'Right Side Led',
	'Dpi 1',
	'dpi 2',
	'Dpi 3',
	'Battery indicator',
];

const vLedPositions = [
	[3, 0],
	[0, 1],
	[0, 2],
	[0, 3],
	[0, 4],
	[0, 5],
	[3, 5],
	[5, 5],
	[0, 0],
	[0, 1],
	[0, 2],
	[3, 1],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

function EnableSoftwareControl() {
	hid.write([0x00, 0x09, 0x01, 0x03, 0x00, 0x02], 65);
	hid.write([0x00, 0x09, 0x02, 0x6e], 65);
	hid.write([0x00, 0x09, 0x0d, 0x00, 0x01], 65);
}

function ReturnToHardwareControl() {
	hid.write([0x00, 0x09, 0x01, 0x03, 0x00, 0x01], 65);
}

export function init(): void {
	EnableSoftwareControl();
}

export function render(): void {
	sendColors();
}

export function shutdown() {
	ReturnToHardwareControl();
}

function sendColors(shutdown = false) {
	let packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x09;
	packet[0x02] = 0x06;
	packet[0x03] = 0x00;
	packet[0x04] = 0x24;
	packet[0x05] = 0x00;
	packet[0x06] = 0x00;
	packet[0x07] = 0x00;

	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];
	var col = leds.color(iX, iY);

	const red = new Array(12).fill(0);
	const green = new Array(12).fill(0);
	const blue = new Array(12).fill(0);

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col: Color;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		red[iIdx] = col[0];
		green[iIdx] = col[1];
		blue[iIdx] = col[2];
	}

	packet = packet.concat(red.splice(0, 12));
	packet = packet.concat(green.splice(0, 12));
	packet = packet.concat(blue.splice(0, 12));

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
