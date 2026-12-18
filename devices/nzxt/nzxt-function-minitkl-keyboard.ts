import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'nzxt/nzxt-function-minitkl-keyboard',
	name: 'NZXT Function MiniTKL',
	vendor: 'nzxt',
	kind: 'keyboard',
	usb: [
		{ vid: 0x1e71, pid: 0x2105 },
		{ vid: 0x1e71, pid: 0x2108 },
	],
	grid: [10, 10],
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

const vLedNames = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Null', 'Null', 'Zone 5', 'Zone 6', 'Zone 7', 'Zone 8'];

const vLedPositions = [
	[0, 1],
	[1, 1],
	[3, 1],
	[4, 1],
	[0, 0],
	[0, 0],
	[7, 1],
	[6, 1],
	[5, 1],
	[2, 1],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	Header();
	Header2();
}

export function render(): void {
	sendColorBurstOne();
	sendColorBurstTwo();
	sendColorBurstThree();
	sendColorBurstFour();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColorBurstOne('#000000');
		sendColorBurstTwo('#000000');
		sendColorBurstThree('#000000');
		sendColorBurstFour('#000000');
	} else {
		sendColorBurstOne(shutdownColor);
		sendColorBurstTwo(shutdownColor);
		sendColorBurstThree(shutdownColor);
		sendColorBurstFour(shutdownColor);
	}
}

function Header() {
	const packet = [0x43, 0x81, 0x00, 0x84];
	hid.write(packet, 10);
}

function Header2() {
	const packet = [0x43, 0x81, 0x00, 0x86];
	hid.write(packet, 10);
}

function sendColorBurstOne(overrideColor?: any) {
	const packet: any[] = [];

	for (let zone_idx = 0; zone_idx < 2; zone_idx++) {
		const offset = zone_idx;
		const iX = vLedPositions[offset][0];
		const iY = vLedPositions[offset][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode == 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iX, iY);
		}

		packet[zone_idx * 22 + 23] = col[0];
		packet[zone_idx * 22 + 24] = col[1];
		packet[zone_idx * 22 + 25] = col[2];
	}

	packet[0x00] = 0x43;
	packet[0x01] = 0xbd;
	packet[0x02] = 0x03;
	packet[0x03] = 0x10;
	packet[0x04] = 0x01;
	packet[0x05] = 0x01;
	packet[0x06] = 0x00;
	packet[0x07] = 0x03;
	packet[0x08] = 0x00;
	packet[0x09] = 0x03;
	packet[0x0a] = 0x00;
	packet[0x0b] = 0x03;
	packet[0x0c] = 0x00;
	packet[0x0d] = 0x01;
	packet[0x0e] = 0x00;
	packet[0x0f] = 0x03;
	packet[0x10] = 0x00;
	packet[0x11] = 0x00;
	packet[0x12] = 0x00;
	packet[0x13] = 0x00;
	packet[0x14] = 0x00;
	packet[0x1a] = 0x01;
	packet[0x1b] = 0x06;
	packet[29] = 0x0c;
	packet[31] = 0x0c;
	packet[33] = 0x0c;
	packet[35] = 0x0c;
	packet[37] = 0x04;
	packet[48] = 0x01;
	packet[49] = 0x60;
	packet[51] = 0xc0;
	packet[53] = 0xc0;
	packet[55] = 0xc0;
	packet[57] = 0xc0;
	packet[59] = 0x20;

	hid.write(packet, 65);
}

function sendColorBurstTwo(overrideColor?: any) {
	const packet: any[] = [];

	for (let zone_idx = 0; zone_idx < 3; zone_idx++) {
		const offset = zone_idx + 2;
		const iX = vLedPositions[offset][0];
		const iY = vLedPositions[offset][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode == 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iX, iY);
		}

		packet[zone_idx * 22 + 6] = col[0];
		packet[zone_idx * 22 + 7] = col[1];
		packet[zone_idx * 22 + 8] = col[2];
	}

	packet[0x00] = 0x43;
	packet[0x01] = 0x3d;
	packet[0x02] = 0x02;
	packet[0x03] = 0x00;
	packet[0x04] = 0x00;

	packet[0x05] = 0x00;

	packet[0x09] = 0x01;
	packet[0x0a] = 0x80;

	packet[0x0b] = 0x01;
	packet[0x0c] = 0x00;
	packet[0x0d] = 0x03;
	packet[0x0e] = 0x00;
	packet[0x0f] = 0x03;
	packet[0x10] = 0x00;
	packet[0x11] = 0x03;
	packet[0x12] = 0x00;
	packet[0x13] = 0x03;
	packet[0x14] = 0x00;

	packet[0x1b] = 0x00;

	packet[0x1f] = 0x01;
	packet[0x2a] = 0x00;
	packet[0x2c] = 0xc0;
	packet[0x2e] = 0x46;
	packet[0x2f] = 0x0e;

	packet[0x35] = 0x01;

	hid.write(packet, 65);
}

function sendColorBurstThree(overrideColor?: any) {
	const packet: any[] = [];

	for (let zone_idx = 0; zone_idx < 3; zone_idx++) {
		const offset = zone_idx + 5;
		const iX = vLedPositions[offset][0];
		const iY = vLedPositions[offset][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode == 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iX, iY);
		}

		packet[zone_idx * 22 + 11] = col[0];
		packet[zone_idx * 22 + 12] = col[1];
		packet[zone_idx * 22 + 13] = col[2];
	}

	packet[0x00] = 0x43;
	packet[0x01] = 0x3d;
	packet[0x02] = 0x01;
	packet[0x03] = 0x00;
	packet[0x04] = 0x00;

	packet[0x05] = 0x32;
	packet[0x06] = 0x04;
	packet[0x07] = 0xb0;
	packet[0x08] = 0x11;
	packet[0x09] = 0x00;
	packet[0x0a] = 0x00;
	packet[0x0e] = 0x01;
	packet[0x0f] = 0x00;
	packet[0x10] = 0x40;

	packet[0x18] = 0x40;
	packet[0x19] = 0x00;
	packet[0x1a] = 0x40;
	packet[0x1b] = 0x08;
	packet[0x1c] = 0x43;
	packet[0x1d] = 0x08;
	packet[0x1e] = 0x40;
	packet[0x1f] = 0x00;
	packet[0x20] = 0x00;
	packet[0x24] = 0x01;
	packet[0x25] = 0x00;
	packet[0x26] = 0xf0;
	packet[0x27] = 0x00;
	packet[0x28] = 0x40;
	packet[0x29] = 0x00;
	packet[0x2a] = 0xe0;
	packet[0x2b] = 0x00;
	packet[0x2c] = 0x60;
	packet[0x2d] = 0x00;
	packet[0x2e] = 0x20;
	packet[0x2f] = 0x00;
	packet[0x30] = 0x34;

	packet[54] = 0x00;
	packet[58] = 0x01;

	packet[60] = 0x0e;
	packet[62] = 0x1c;

	hid.write(packet, 65);
}

function sendColorBurstFour(overrideColor?: any) {
	const packet: any[] = [];

	for (let zone_idx = 0; zone_idx < 2; zone_idx++) {
		const offset = zone_idx + 8;
		const iX = vLedPositions[offset][0];
		const iY = vLedPositions[offset][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode == 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iX, iY);
		}

		packet[zone_idx * 22 + 16] = col[0];
		packet[zone_idx * 22 + 17] = col[1];
		packet[zone_idx * 22 + 18] = col[2];
	}

	packet[0x00] = 0x43;
	packet[0x01] = 0x26;
	packet[0x02] = 0x00;
	packet[0x03] = 0x1c;
	packet[0x04] = 0x00;

	packet[0x05] = 0x0c;
	packet[0x06] = 0x00;
	packet[0x07] = 0x0c;
	packet[0x08] = 0x00;
	packet[0x09] = 0x0a;
	packet[0x0a] = 0x00;
	packet[0x0b] = 0x00;
	packet[0x0c] = 0x00;
	packet[0x0d] = 0x00;
	packet[0x0e] = 0x00;
	packet[0x0f] = 0x00;

	packet[0x13] = 0x01;
	packet[0x14] = 0x18;
	packet[0x16] = 0x30;
	packet[0x18] = 0x30;
	packet[0x1a] = 0x30;
	packet[0x1c] = 0x30;

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
