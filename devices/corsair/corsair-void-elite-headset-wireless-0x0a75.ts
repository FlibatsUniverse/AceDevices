import { hexToRgb } from '../../lib/color';
import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'corsair/corsair-void-elite-headset-wireless-0x0a75',
	name: 'Corsair Void Elite Wireless Headset',
	vendor: 'corsair',
	kind: 'headset',
	usb: [{ vid: 0x1b1c, pid: 0x0a75 }],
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
const vLedNames = ['Left Cans', 'Right Can'];

const vLedPositions = [
	[0, 2],
	[2, 2],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	writeHex('C8 01', 20);
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	new Array(3).fill(0);
	new Array(3).fill(0);
	new Array(3).fill(0);

	const packet: any[] = [];
	packet[0x00] = 0xcb;
	packet[0x01] = 0x06;
	packet[0x02] = 0x1c;
	packet[0x03] = 0xff;
	packet[0x04] = 0x16;
	packet[0x05] = 0xdc;
	packet[0x06] = 0x17;
	packet[0x07] = 0x9a;
	packet[0x08] = 0x1d;
	packet[0x09] = 0xff;
	packet[0x0a] = 0x18;
	packet[0x0b] = 0xdc;
	packet[0x0c] = 0x19;
	packet[0x0d] = 0x9a;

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

		packet[zone_idx * 6 + 3] = col[0];
		packet[zone_idx * 6 + 5] = col[1];
		packet[zone_idx * 6 + 7] = col[2];
	}

	hid.write(packet, 20);
	hid.pause(30);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3 && endpoint.usage === 1 && endpoint.usage_page === 0xffc5;
}

export function shutdown() {
	writeHex('C8 00', 20);
}
