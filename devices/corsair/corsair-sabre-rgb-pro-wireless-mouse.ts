import { writeHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-sabre-rgb-pro-wireless-mouse',
	name: 'Corsair Sabre RGB PRO Wireless',
	vendor: 'corsair',
	kind: 'mouse',
	usb: [{ vid: 0x1b1c, pid: 0x1ba6 }],
	grid: [5, 3],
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
const vLedNames = ['Logo', 'Scroll Zone', 'Front Zone'];

const vLedPositions = [
	[3, 2],
	[3, 1],
	[3, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	writeHex('00 09 01 03 00 02', 65);
	writeHex('00 09 0D 00 01', 65);

	if (DpiControl) {
		setDpi(dpi1);
	}
}

function sendColors(shutdown = false) {
	let packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x09;
	packet[0x02] = 0x06;
	packet[0x03] = 0x00;
	packet[0x04] = 0x12;
	packet[0x05] = 0x00;
	packet[0x06] = 0x00;
	packet[0x07] = 0x00;

	const red = new Array(3).fill(0);
	const green = new Array(3).fill(0);
	const blue = new Array(3).fill(0);

	for (let zone_idx = 0; zone_idx < vLedPositions.length; zone_idx++) {
		const iX = vLedPositions[zone_idx][0];
		const iY = vLedPositions[zone_idx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iX, iY);
		}

		red[zone_idx] = col[0];
		green[zone_idx] = col[1];
		blue[zone_idx] = col[2];
	}

	packet = packet.concat(red);
	packet = packet.concat(green);
	packet = packet.concat(blue);
	hid.write(packet, 65);
}
export function render(): void {
	sendColors();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}

	hid.pause(1);
}

function setDpi(dpi?: any) {
	savedDpi1 = dpi;

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x09;
	packet[2] = 0x01;
	packet[3] = 0x21;
	packet[4] = 0x00;
	packet[5] = dpi % 256;
	packet[6] = Math.floor(dpi / 256);
	hid.write(packet, 65);
	hid.pause(2);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x09;
	packet[2] = 0x01;
	packet[3] = 0x22;
	packet[4] = 0x00;
	packet[5] = dpi % 256;
	packet[6] = Math.floor(dpi / 256);
	hid.write(packet, 65);
}
export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}

export function shutdown() {
	writeHex('00 09 01 03 00 01', 65);
}
