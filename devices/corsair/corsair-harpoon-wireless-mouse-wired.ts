import { writeHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-harpoon-wireless-mouse-wired',
	name: 'Corsair Harpoon Wireless - WIRED',
	vendor: 'corsair',
	kind: 'mouse',
	usb: [{ vid: 0x1b1c, pid: 0x1b5e }],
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
const vLedNames = ['Dpi Zone', 'Logo Zone'];

const vLedPositions = [
	[1, 0],
	[1, 2],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	writeHex('00 08 01 03 00 02', 65);
	writeHex('00 08 02 00 E8 03', 65);
	writeHex('00 08 0D 00 01', 65);

	if (DpiControl) {
		setDpi(dpi1);
	}
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 0x06;
	packet[0x03] = 0x00;
	packet[0x04] = 0x06;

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

		packet[zone_idx + 8] = col[0];
		packet[zone_idx + 10] = col[1];
		packet[zone_idx + 12] = col[2];
	}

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
	hid.pause(10);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x08;
	packet[2] = 0x01;
	packet[3] = 0x18;
	packet[4] = 0x00;
	packet[5] = RoundedDpi % 256;
	packet[6] = Math.floor(RoundedDpi / 256);
	hid.write(packet, 65);
}
export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}

export function shutdown() {
	sendColors(true);
	writeHex('00 08 01 03 00 01', 65);
}
