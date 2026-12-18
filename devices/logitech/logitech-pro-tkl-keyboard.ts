import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'logitech/logitech-pro-tkl-keyboard',
	name: 'Logitech Pro TKL',
	vendor: 'logitech',
	kind: 'keyboard',
	usb: [{ vid: 0x046d, pid: 0xc339 }],
	grid: [18, 7],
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

const vLedNames = [
	'Esc',
	'F1',
	'F2',
	'F3',
	'F4',
	'F5',
	'F6',
	'F7',
	'F8',
	'F9',
	'F10',
	'F11',
	'F12',
	'Print Screen',
	'Scroll Lock',
	'Pause Break',
	'`',
	'1',
	'2',
	'3',
	'4',
	'5',
	'6',
	'7',
	'8',
	'9',
	'0',
	'-_',
	'=+',
	'Backspace',
	'Insert',
	'Home',
	'Page Up',
	'Tab',
	'Q',
	'W',
	'E',
	'R',
	'T',
	'Y',
	'U',
	'I',
	'O',
	'P',
	'[',
	']',
	'\\',
	'Del',
	'End',
	'Page Down',
	'CapsLock',
	'A',
	'S',
	'D',
	'F',
	'G',
	'H',
	'J',
	'K',
	'L',
	';',
	"'",
	'ISO_/',
	'Enter',
	'Left Shift',
	'ISO_Y',
	'Z',
	'X',
	'C',
	'V',
	'B',
	'N',
	'M',
	',',
	'.',
	'/',
	'Right Shift',
	'Up Arrow',
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'Space',
	'Right Alt',
	'Fn',
	'Menu',
	'Right Ctrl',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',
];

const vKeymap = [
	0x29, 0x3a, 0x3b, 0x3c, 0x3d, 0x3e, 0x3f, 0x40, 0x41, 0x42, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x35, 0x1e, 0x1f,
	0x20, 0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x27, 0x2d, 0x2e, 0x2a, 0x49, 0x4a, 0x4b, 0x2b, 0x14, 0x1a, 0x08, 0x15,
	0x17, 0x1c, 0x18, 0x0c, 0x12, 0x13, 0x2f, 0x30, 0x31, 0x4c, 0x4d, 0x4e, 0x39, 0x04, 0x16, 0x07, 0x09, 0x0a, 0x0b,
	0x0d, 0x0e, 0x0f, 0x33, 0x34, 0x32, 0x28, 0xe1, 0x64, 0x1d, 0x1b, 0x06, 0x19, 0x05, 0x11, 0x10, 0x36, 0x37, 0x38,
	0xe5, 0x52, 0xe0, 0xe3, 0xe2, 0x2c, 0xe6, 0xe7, 0x65, 0xe4, 0x50, 0x51, 0x4f,
];

const vLedPositions = [
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[5, 1],
	[6, 1],
	[7, 1],
	[8, 1],
	[9, 1],
	[10, 1],
	[11, 1],
	[12, 1],
	[13, 1],
	[15, 1],
	[16, 1],
	[17, 1],
	[1, 2],
	[2, 2],
	[3, 2],
	[4, 2],
	[5, 2],
	[6, 2],
	[7, 2],
	[8, 2],
	[9, 2],
	[10, 2],
	[11, 2],
	[12, 2],
	[13, 2],
	[14, 2],
	[15, 2],
	[16, 2],
	[17, 2],
	[1, 3],
	[2, 3],
	[3, 3],
	[4, 3],
	[5, 3],
	[6, 3],
	[7, 3],
	[8, 3],
	[9, 3],
	[10, 3],
	[11, 3],
	[12, 3],
	[13, 3],
	[14, 3],
	[15, 3],
	[16, 3],
	[17, 3],
	[1, 4],
	[2, 4],
	[3, 4],
	[4, 4],
	[5, 4],
	[6, 4],
	[7, 4],
	[8, 4],
	[9, 4],
	[10, 4],
	[11, 4],
	[12, 4],
	[13, 4],
	[14, 4],
	[1, 5],
	[2, 5],
	[2, 5],
	[3, 5],
	[4, 5],
	[5, 5],
	[6, 5],
	[7, 5],
	[8, 5],
	[9, 5],
	[10, 5],
	[11, 5],
	[14, 5],
	[16, 5],
	[1, 6],
	[2, 6],
	[3, 6],
	[7, 6],
	[11, 6],
	[12, 6],
	[13, 6],
	[14, 6],
	[15, 6],
	[16, 6],
	[17, 6],
];
const vMediaPositions = [
	[17, 0],
	[15, 0],
];
const vLogoPositions = [[0, 0]];
export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

function Apply() {
	const packet: any[] = [];

	packet[0] = 0x11;
	packet[1] = 0xff;
	packet[2] = 0x0c;
	packet[3] = 0x5c;

	hid.setEndpoint(1, 0x0602, 0xff43);
	hid.write(packet, 20);
}

function SendLogoZones(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x11;
	packet[1] = 0xff;
	packet[2] = 0x0c;
	packet[3] = 0x3e;
	packet[4] = 0x00;
	packet[5] = 0x10;
	packet[6] = 0x00;
	packet[7] = 0x01;

	for (let iIdx = 0; iIdx < vLogoPositions.length; iIdx++) {
		const iLedIdx = iIdx * 4 + 8;
		const iKeyPosX = vLogoPositions[iIdx][0];
		const iKeyPosY = vLogoPositions[iIdx][1];

		if (shutdown) {
			var col: any = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			var col: any = hexToRgb(forcedColor);
		} else {
			var col: any = leds.color(iKeyPosX, iKeyPosY);
		}

		packet[iLedIdx] = iIdx + 1;
		packet[iLedIdx + 1] = col[0];
		packet[iLedIdx + 2] = col[1];
		packet[iLedIdx + 3] = col[2];
	}

	hid.setEndpoint(1, 0x0602, 0xff43);
	hid.write(packet, 20);
	hid.pause(1);
}

function SendMediaPacket(startIdx?: any, count?: any, shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x11;
	packet[1] = 0xff;
	packet[2] = 0x0c;
	packet[3] = 0x3d;
	packet[4] = 0x00;
	packet[5] = 0x40;
	packet[6] = 0x00;
	packet[7] = count;

	for (let iIdx = 0; iIdx < count; iIdx++) {
		const iLedIdx = iIdx * 4 + 8;
		const iKeyPosX = vMediaPositions[iIdx][0];
		const iKeyPosY = vMediaPositions[iIdx][1];

		if (shutdown) {
			var col: any = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			var col: any = hexToRgb(forcedColor);
		} else {
			var col: any = leds.color(iKeyPosX, iKeyPosY);
		}

		packet[iLedIdx] = iIdx + 1;
		packet[iLedIdx + 1] = col[0];
		packet[iLedIdx + 2] = col[1];
		packet[iLedIdx + 3] = col[2];
	}

	hid.setEndpoint(1, 0x0602, 0xff43);
	hid.write(packet, 20);
	hid.pause(1);
}

function SendPacket(startIdx?: any, count?: any, shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x12;
	packet[1] = 0xff;
	packet[2] = 0x0c;
	packet[3] = 0x3c;
	packet[4] = 0x00;
	packet[5] = 0x01;
	packet[6] = 0x00;
	packet[7] = count;

	for (let iIdx = 0; iIdx < count; iIdx++) {
		const iLedIdx = iIdx * 4 + 8;
		const iKeyIdx = startIdx + iIdx;
		const iKeyPosX = vLedPositions[iKeyIdx][0];
		const iKeyPosY = vLedPositions[iKeyIdx][1];

		if (shutdown) {
			var col: any = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			var col: any = hexToRgb(forcedColor);
		} else {
			var col: any = leds.color(iKeyPosX, iKeyPosY);
		}

		packet[iLedIdx] = vKeymap[iKeyIdx];
		packet[iLedIdx + 1] = col[0];
		packet[iLedIdx + 2] = col[1];
		packet[iLedIdx + 3] = col[2];
	}

	hid.setEndpoint(1, 0x0604, 0xff43);
	hid.write(packet, 64);
	hid.pause(1);
}

export function render(): void {
	SendPacket(0, 14);
	SendPacket(14, 14);
	SendPacket(28, 14);
	SendPacket(42, 14);
	SendPacket(56, 14);
	SendPacket(70, 14);
	SendPacket(84, 5);
	SendMediaPacket(0, 2);
	SendLogoZones();
	Apply();
}

export function shutdown() {
	SendPacket(0, 14, true);
	SendPacket(14, 14, true);
	SendPacket(28, 14, true);
	SendPacket(42, 14, true);
	SendPacket(56, 14, true);
	SendPacket(70, 14, true);
	SendPacket(84, 5, true);
	SendMediaPacket(0, 2, true);
	SendLogoZones(true);
	Apply();
}

export function match(endpoint: HidEndpoint) {
	return (
		(endpoint.interface === 1 && endpoint.usage === 0x0602) || (endpoint.interface === 1 && endpoint.usage === 0x0604)
	);
}
