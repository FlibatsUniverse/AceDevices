import { hexToRgb } from '../../lib/color';
import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'corsair/corsair-virtuoso-wireless-gaming-headset',
	name: 'Corsair Virtuoso Wireless Gaming Headset',
	vendor: 'corsair',
	kind: 'headset',
	usb: [
		{ vid: 0x1b1c, pid: 0x0a4c },
		{ vid: 0x1b1c, pid: 0x0a5c },
	],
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
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
const vLedNames = ['Left Cans', 'Right Can', 'Mic'];

const vLedPositions = [
	[0, 2],
	[2, 2],
	[1, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

function EnableSoftwareControl() {
	writeHex('02 09 01 03 00 02', 64);
	writeHex('02 09 0D 00 01', 64);
}

function ReturnToHardwareControl() {
	writeHex('02 09 01 03 00 01', 64);
}

export function init(): void {
	EnableSoftwareControl();
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	const red = new Array(3).fill(0);
	const green = new Array(3).fill(0);
	const blue = new Array(3).fill(0);

	let packet: any[] = [];

	packet[0x00] = 0x02;
	packet[0x01] = 0x09;
	packet[0x02] = 0x06;
	packet[0x03] = 0x00;
	packet[0x04] = 0x09;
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

		red[zone_idx] = col[0];
		green[zone_idx] = col[1];
		blue[zone_idx] = col[2];
	}

	packet = packet.concat(red);
	packet = packet.concat(green);
	packet = packet.concat(blue);

	hid.write(packet, 64);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 4 && endpoint.usage === 1;
}

export function shutdown() {
	ReturnToHardwareControl();
}
