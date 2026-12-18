import { hexToRgb } from '../../lib/color';
import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'corsair/corsair-sabre-pro-mouse',
	name: 'Corsair Sabre Pro',
	vendor: 'corsair',
	kind: 'mouse',
	usb: [{ vid: 0x1b1c, pid: 0x1b79 }],
	grid: [3, 5],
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
const vLedNames = ['Logo Zone', 'Scroll Zone', 'DPI Zone 1', 'DPI Zone 2', 'DPI Zone 3'];

const vLedPositions = [
	[1, 4],
	[1, 2],
	[0, 1],
	[0, 2],
	[0, 3],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

function EnableSoftwareControl() {
	writeHex('00 08 01 03 00 02', 65);

	writeHex('00 08 0D 00 02', 65);

	writeHex('00 08 06 00 06 00 00 00 01 01 01 00 00 01', 65);

	writeHex('00 08 0D 00 01', 65);

	if (DpiControl) {
		setDpi(dpi1);
	}
}

function setDpi(dpi?: any) {
	savedDpi1 = dpi;

	const RoundedDpi = Math.round(dpi / 100) * 100;
	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x08;
	packet[2] = 0x01;
	packet[3] = 0x20;
	packet[4] = 0x00;
	packet[5] = RoundedDpi % 256;
	packet[6] = Math.floor(RoundedDpi / 256);
	hid.write(packet, 65);
	hid.read(packet, 65);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x08;
	packet[2] = 0x01;
	packet[3] = 0x22;
	packet[4] = 0x00;
	packet[5] = RoundedDpi % 256;
	packet[6] = Math.floor(RoundedDpi / 256);
	hid.write(packet, 65);
	hid.read(packet, 65);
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

function sendColors(shutdown = false) {
	const RGBData = new Array(20).fill(0);
	let packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 0x06;
	packet[0x03] = 0x00;
	packet[0x04] = 0x0f;
	packet[0x05] = 0x00;
	packet[0x06] = 0x00;
	packet[0x07] = 0x00;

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

		RGBData[zone_idx] = col[0];
		RGBData[zone_idx + 5] = col[1];
		RGBData[zone_idx + 10] = col[2];
	}

	packet = packet.concat(RGBData);
	hid.write(packet, 65);
	hid.read(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}

export function shutdown() {
	writeHex('00 08 01 03 00 01', 65);

	const packet = [0x08];
	hid.read(packet, 65);
}
