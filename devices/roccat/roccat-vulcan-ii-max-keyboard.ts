import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-vulcan-ii-max-keyboard',
	name: 'Roccat Vulcan II MAX',
	vendor: 'roccat',
	kind: 'keyboard',
	usb: [{ vid: 0x1e7d, pid: 0x2ee2 }],
	grid: [21, 8],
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
			property: 'layout',
			group: '',
			label: 'Keyboard Layout',
			type: 'combobox',
			values: ['ANSI', 'ISO'],
			default: 'ANSI',
		},
		{
			property: 'dualLedControl',
			group: 'lighting',
			label: 'Enable Control of Secondary LEDs',
			type: 'boolean',
			default: 'true',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let layout: any;
declare let dualLedControl: any;

let vKeys: any[] = [];
let vDualKeys: any[] = [];

const vKeysANSI = [
	2, 13, 20, 25, 31, 35, 47, 53, 59, 65, 71, 77, 79, 83, 87, 92, 114, 115, 116, 3, 8, 14, 21, 26, 30, 36, 41, 48, 54,
	60, 66, 72, 80, 84, 88, 93, 96, 101, 105, 110, 4, 9, 15, 22, 27, 32, 37, 42, 49, 55, 61, 67, 73, 81, 85, 89, 94, 97,
	102, 106, 111, 5, 10, 16, 23, 28, 29, 38, 43, 50, 56, 62, 68, 74, 82, 98, 103, 107, 0, 6, 11, 17, 24, 33, 34, 39, 44,
	51, 57, 63, 75, 90, 108, 104, 99, 113, 1, 7, 12, 40, 58, 64, 70, 76, 86, 91, 95, 100, 109, 150, 173, 167, 161, 155,
	149, 172, 166, 160, 154, 148, 171, 165, 159, 153, 147,
];

const vKeyNames = [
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
	'Rewind',
	'Pause',
	'Skip',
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
	'NumLock',
	'Num /',
	'Num *',
	'Num -',
	'Tab',
	'Q',
	'W',
	'E',
	'R',
	'T',
	'Z',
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
	'Num 7',
	'Num 8',
	'Num 9',
	'Num +',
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
	'#',
	'Enter',
	'Num 4',
	'Num 5',
	'Num 6',
	'Left Shift',
	'<',
	'Y',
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
	'Num 1',
	'Num 2',
	'Num 3',
	'Num Enter',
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
	'Num 0',
	'Num .',
	'Underglow 1',
	'Underglow 2',
	'Underglow 3',
	'Underglow 4',
	'Underglow 5',
	'Underglow 6',
	'Underglow 7',
	'Underglow 8',
	'Underglow 9',
	'Underglow 10',
	'Underglow 11',
	'Underglow 12',
	'Underglow 13',
	'Underglow 14',
	'Underglow 15',
	'Underglow 16',
];

const vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[15, 0],
	[16, 0],
	[17, 0],
	[18, 0],
	[19, 0],
	[0, 1],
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
	[14, 1],
	[15, 1],
	[16, 1],
	[17, 1],
	[18, 1],
	[19, 1],
	[20, 1],
	[0, 2],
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
	[18, 2],
	[19, 2],
	[20, 2],
	[0, 3],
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
	[17, 3],
	[18, 3],
	[19, 3],
	[0, 4],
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
	[13, 4],
	[15, 4],
	[17, 4],
	[18, 4],
	[19, 4],
	[20, 4],
	[0, 5],
	[1, 5],
	[2, 5],
	[6, 5],
	[10, 6],
	[11, 5],
	[12, 5],
	[13, 5],
	[14, 5],
	[15, 5],
	[16, 5],
	[17, 5],
	[19, 5],
	[0, 6],
	[1, 6],
	[2, 6],
	[3, 6],
	[5, 6],
	[7, 6],
	[9, 6],
	[10, 6],
	[11, 6],
	[12, 6],
	[13, 6],
	[15, 6],
	[16, 6],
	[17, 6],
	[18, 6],
	[20, 6],
];

const vDualKeysANSI = [
	2, 13, 20, 25, 31, 35, 47, 53, 59, 65, 71, 77, 79, 83, 87, 92, 114, 115, 116, 3, 8, 14, 21, 26, 30, 36, 41, 48, 54,
	60, 66, 72, 80, 84, 88, 93, 96, 101, 105, 110, 4, 9, 15, 22, 27, 32, 37, 42, 49, 55, 61, 67, 73, 81, 85, 89, 94, 97,
	102, 106, 111, 5, 10, 16, 23, 28, 29, 38, 43, 50, 56, 62, 68, 74, 82, 98, 103, 107, 0, 6, 11, 17, 24, 33, 34, 39, 44,
	51, 57, 63, 75, 90, 108, 104, 99, 113, 1, 7, 12, 40, 58, 64, 70, 76, 86, 91, 95, 100, 109, 150, 173, 167, 161, 155,
	149, 172, 166, 160, 154, 148, 171, 165, 159, 153, 147,

	137, 123, 129, 135, 141, 118, 124, 130, 136, 142, 122, 128, 134, 140, 146,

	117, 126, 132, 139,

	120, 144, 138, 125,
];

const vDualKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[15, 0],
	[16, 0],
	[17, 0],
	[18, 0],
	[19, 0],
	[0, 1],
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
	[14, 1],
	[15, 1],
	[16, 1],
	[17, 1],
	[18, 1],
	[19, 1],
	[20, 1],
	[0, 2],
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
	[18, 2],
	[19, 2],
	[20, 2],
	[0, 3],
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
	[17, 3],
	[18, 3],
	[19, 3],
	[0, 4],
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
	[13, 4],
	[15, 4],
	[17, 4],
	[18, 4],
	[19, 4],
	[20, 4],
	[0, 5],
	[1, 5],
	[2, 5],
	[6, 5],
	[10, 6],
	[11, 5],
	[12, 5],
	[13, 5],
	[14, 5],
	[15, 5],
	[16, 5],
	[17, 5],
	[19, 5],
	[0, 6],
	[1, 6],
	[2, 6],
	[3, 6],
	[5, 6],
	[7, 6],
	[9, 6],
	[10, 6],
	[11, 6],
	[12, 6],
	[13, 6],
	[15, 6],
	[16, 6],
	[17, 6],
	[18, 6],
	[20, 6],

	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[15, 0],
	[16, 0],
	[14, 1],
	[15, 1],
	[16, 1],
	[17, 1],
	[14, 2],
	[15, 2],
	[16, 2],
	[0, 3],
];

const vDualKeyNames = [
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
	'Rewind',
	'Pause',
	'Skip',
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
	'NumLock',
	'Num /',
	'Num *',
	'Num -',
	'Tab',
	'Q',
	'W',
	'E',
	'R',
	'T',
	'Z',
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
	'Num 7',
	'Num 8',
	'Num 9',
	'Num +',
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
	'#',
	'Enter',
	'Num 4',
	'Num 5',
	'Num 6',
	'Left Shift',
	'<',
	'Y',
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
	'Num 1',
	'Num 2',
	'Num 3',
	'Num Enter',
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
	'Num 0',
	'Num .',
	'Underglow 1',
	'Underglow 2',
	'Underglow 3',
	'Underglow 4',
	'Underglow 5',
	'Underglow 6',
	'Underglow 7',
	'Underglow 8',
	'Underglow 9',
	'Underglow 10',
	'Underglow 11',
	'Underglow 12',
	'Underglow 13',
	'Underglow 14',
	'Underglow 15',
	'Underglow 16',
	'F1 Dual',
	'F2 Dual',
	'F3 Dual',
	'F4 Dual',
	'F5 Dual',
	'F6 Dual',
	'F7 Dual',
	'F8 Dual',
	'F9 Dual',
	'F10 Dual',
	'F11 Dual',
	'F12 Dual',
	'Print Screen Dual',
	'Scroll Lock Dual',
	'Pause Break Dual',
	'Insert Dual',
	'Home Dual',
	'Page Up Dual',
	'NumLock Dual',
	'Del Dual',
	'End Dual',
	'Page Down Dual',
	'CapsLock Dual',
];

const vKeysISO = [
	2, 13, 20, 25, 31, 35, 47, 53, 59, 65, 71, 77, 79, 83, 87, 92, 114, 115, 116, 3, 8, 14, 21, 26, 30, 36, 41, 48, 54,
	60, 66, 72, 80, 84, 88, 93, 96, 101, 105, 110, 4, 9, 15, 22, 27, 32, 37, 61, 49, 55, 42, 67, 73, 81, 85, 89, 94, 97,
	102, 106, 111, 5, 10, 16, 23, 28, 29, 38, 43, 50, 56, 62, 68, 74, 82, 98, 103, 107, 0, 6, 11, 17, 24, 33, 34, 39, 44,
	51, 57, 63, 75, 90, 108, 104, 99, 113, 1, 7, 12, 40, 58, 64, 70, 76, 86, 91, 95, 100, 109, 150, 173, 167, 161, 155,
	149, 172, 166, 160, 154, 148, 171, 165, 159, 153, 147,
];

const vDualKeysISO = [
	2, 13, 20, 25, 31, 35, 47, 53, 59, 65, 71, 77, 79, 83, 87, 92, 114, 115, 116, 3, 8, 14, 21, 26, 30, 36, 41, 48, 54,
	60, 66, 72, 80, 84, 88, 93, 96, 101, 105, 110, 4, 9, 15, 22, 27, 32, 37, 61, 49, 55, 42, 67, 73, 81, 85, 89, 94, 97,
	102, 106, 111, 5, 10, 16, 23, 28, 29, 38, 43, 50, 56, 62, 68, 74, 82, 98, 103, 107, 0, 6, 11, 17, 24, 33, 34, 39, 44,
	51, 57, 63, 75, 90, 108, 104, 99, 113, 1, 7, 12, 40, 58, 64, 70, 76, 86, 91, 95, 100, 109, 150, 173, 167, 161, 155,
	149, 172, 166, 160, 154, 148, 171, 165, 159, 153, 147,

	137, 123, 129, 135, 141, 118, 124, 130, 136, 142, 122, 128, 134, 140, 146,

	117, 126, 132, 139,

	120, 144, 138, 125,
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function onlayoutChanged() {
	if (layout === 'ANSI') {
		vKeys = vKeysANSI;
		vDualKeys = vDualKeysANSI;
	} else {
		vKeys = vKeysISO;
		vDualKeys = vDualKeysISO;
	}

	log(`Layout changed to ${layout}`);
	leds.setControllable(vKeyNames, vKeyPositions);
}

export function init(): void {
	onlayoutChanged();

	if (dualLedControl) {
		leds.setControllable(vDualKeyNames, vDualKeyPositions);
	}

	hid.setEndpoint(1, 1, 0xff01);
	hid.sendReport([0x0d, 0x10, 0x00, 0x00, 0x02, 0x0f, 0x45, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00], 16);
	hid.pause(30);
	hid.sendReport([0x0e, 0x05, 0x01, 0x00, 0x00], 5);
	hid.pause(20);

	hid.sendReport(
		[
			0x11, 0x1e, 0x02, 0x00, 0x09, 0x06, 0x45, 0x0b, 0x01, 0xff, 0x0a, 0x00, 0xff, 0x0a, 0x00, 0xff, 0x0a, 0x00, 0xff,
			0x0a, 0x00, 0xff, 0x0a, 0x00, 0xff, 0x0a, 0x00, 0x10, 0x10, 0xff, 0xff, 0x11, 0x00, 0xff, 0x11, 0x00, 0xff, 0x11,
			0x00, 0xff, 0x17, 0x00, 0xff, 0x17, 0x00, 0xff, 0x17, 0x00, 0xff, 0x17, 0x00, 0xff, 0x17, 0x00, 0xff, 0x17, 0x00,
			0xff, 0x1e, 0x00, 0xff, 0x1e, 0x00, 0x1c, 0x1c, 0xff, 0x1c, 0x1c, 0xff, 0xff, 0x1e, 0x00, 0xff, 0x1e, 0x00, 0xff,
			0x1e, 0x00, 0xff, 0x25, 0x00, 0xff, 0x25, 0x00, 0xff, 0x25, 0x00, 0xff, 0x25, 0x00, 0xff, 0x25, 0x00, 0xff, 0x2b,
			0x00, 0xff, 0x2b, 0x00, 0xff, 0x2b, 0x00, 0xff, 0x2b, 0x00, 0xff, 0x32, 0x00, 0xff, 0x32, 0x00, 0xff, 0x39, 0x00,
			0xff, 0x39, 0x00, 0xff, 0x32, 0x00, 0xff, 0x39, 0x00, 0xff, 0x39, 0x00, 0xff, 0x3f, 0x00, 0xff, 0x39, 0x00, 0xff,
			0x39, 0x00, 0xff, 0x3f, 0x00, 0xff, 0x3f, 0x00, 0xff, 0x46, 0x00, 0x3b, 0x3b, 0xff, 0x3b, 0x3b, 0xff, 0xff, 0x3f,
			0x00, 0xff, 0x3f, 0x00, 0xff, 0x46, 0x00, 0xff, 0x46, 0x00, 0xff, 0x4d, 0x00, 0x42, 0x42, 0xff, 0xff, 0x46, 0x00,
			0xff, 0x46, 0x00, 0xff, 0x4d, 0x00, 0xff, 0x4d, 0x00, 0xfe, 0x53, 0x00, 0xfe, 0x53, 0x00, 0xff, 0x4d, 0x00, 0xff,
			0x4d, 0x00, 0xfe, 0x53, 0x00, 0xfc, 0x57, 0x00, 0xfc, 0x57, 0x00, 0xfc, 0x57, 0x00, 0xfc, 0x57, 0x00, 0xfc, 0x57,
			0x00, 0xfc, 0x57, 0x00, 0xfa, 0x5c, 0x00, 0x54, 0x54, 0xff, 0xfa, 0x5c, 0x00, 0xfa, 0x5c, 0x00, 0xfa, 0x5c, 0x00,
			0xfa, 0x5c, 0x00, 0x5b, 0x5b, 0xff, 0xf6, 0x66, 0x00, 0xf6, 0x66, 0x00, 0xf8, 0x62, 0x00, 0x61, 0x61, 0xff, 0xf6,
			0x66, 0x00, 0xf6, 0x66, 0x00, 0xf6, 0x66, 0x00, 0xf6, 0x66, 0x00, 0xf4, 0x6b, 0x00, 0xf4, 0x6b, 0x00, 0xf4, 0x6b,
			0x00, 0xf4, 0x6b, 0x00, 0xf1, 0x71, 0x00, 0xf1, 0x71, 0x00, 0xf1, 0x71, 0x00, 0xf1, 0x71, 0x00, 0xf1, 0x71, 0x00,
			0xef, 0x75, 0x00, 0xef, 0x75, 0x00, 0xef, 0x75, 0x00, 0xef, 0x75, 0x00, 0xed, 0x7a, 0x00, 0xed, 0x7a, 0x00, 0xed,
			0x7a, 0x00, 0xed, 0x7a, 0x00, 0xed, 0x7a, 0x00, 0xeb, 0x7f, 0x00, 0xeb, 0x7f, 0x00, 0xeb, 0x7f, 0x00, 0xeb, 0x7f,
			0x00, 0xe9, 0x84, 0x00, 0xe9, 0x84, 0x00, 0xe9, 0x84, 0x00, 0xe9, 0x84, 0x00, 0xe9, 0x84, 0x00, 0xe7, 0x89, 0x00,
			0xe7, 0x89, 0x00, 0x8d, 0x8d, 0xff, 0xe7, 0x89, 0x00, 0xed, 0x7a, 0x00, 0xeb, 0x7f, 0x00, 0xe9, 0x84, 0x00, 0xf4,
			0x6b, 0x00, 0xff, 0x3f, 0x00, 0x00, 0x00, 0x00, 0xf4, 0x6b, 0x00, 0x00, 0x00, 0x00, 0xf8, 0x62, 0x00, 0xff, 0x1e,
			0x00, 0xff, 0x46, 0x00, 0xff, 0x0a, 0x00, 0xf1, 0x71, 0x00, 0x00, 0x00, 0x00, 0xf6, 0x66, 0x00, 0xff, 0x25, 0x00,
			0xff, 0x4d, 0x00, 0xff, 0x11, 0x00, 0xef, 0x75, 0x00, 0x00, 0x00, 0x00, 0xf4, 0x6b, 0x00, 0xff, 0x2b, 0x00, 0xfc,
			0x57, 0x00, 0xff, 0x17, 0x00, 0xef, 0x75, 0x00, 0xed, 0x7a, 0x00, 0xf1, 0x71, 0x00, 0xff, 0x39, 0x00, 0xfa, 0x5c,
			0x00, 0x00, 0x00, 0x00, 0xf1, 0x71, 0x00, 0x00, 0x00, 0x00, 0xef, 0x75, 0x00, 0xe7, 0x89, 0x00, 0xf6, 0x66, 0x00,
			0xff, 0x39, 0x00, 0xff, 0x0a, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xe9, 0x84, 0x00, 0xfa, 0x5c, 0x00, 0xff,
			0x2b, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xed, 0x7a, 0x00, 0xfc, 0x57, 0x00, 0xff, 0x25,
			0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xef, 0x75, 0x00, 0xfe, 0x53, 0x00, 0xff, 0x17, 0x00,
			0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xf4, 0x6b, 0x00, 0xff, 0x3f, 0x00, 0xff, 0x11, 0x00, 0x00,
			0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x11, 0xcb,
		],
		542,
	);
}

export function render(): void {
	sendColors();
}

export function shutdown() {
	hid.setEndpoint(1, 1, 0xff01);

	hid.sendReport([0x0e, 0x05, 0x00, 0x00, 0x00], 5);
}

export function ondualLedControlChanged() {
	if (dualLedControl) {
		leds.setControllable(vDualKeyNames, vDualKeyPositions);
	} else {
		leds.setControllable(vKeyNames, vKeyPositions);
	}
}

function sendColors(shutdown = false) {
	hid.setEndpoint(3, 1, 0xff00);

	const RGBData: any[] = [];

	if (dualLedControl) {
		for (let iIdx = 0; iIdx < vDualKeys.length; iIdx++) {
			const iPxX = vDualKeyPositions[iIdx][0];
			const iPxY = vDualKeyPositions[iIdx][1];
			let col;

			if (shutdown) {
				col = hexToRgb(shutdownColor);
			} else if (LightingMode === 'Forced') {
				col = hexToRgb(forcedColor);
			} else {
				col = leds.color(iPxX, iPxY);
			}

			RGBData[vDualKeys[iIdx] * 3 + 0] = col[0];
			RGBData[vDualKeys[iIdx] * 3 + 1] = col[1];
			RGBData[vDualKeys[iIdx] * 3 + 2] = col[2];
		}
	} else {
		for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
			const iPxX = vKeyPositions[iIdx][0];
			const iPxY = vKeyPositions[iIdx][1];
			let col;

			if (shutdown) {
				col = hexToRgb(shutdownColor);
			} else if (LightingMode === 'Forced') {
				col = hexToRgb(forcedColor);
			} else {
				col = leds.color(iPxX, iPxY);
			}

			RGBData[vKeys[iIdx] * 3 + 0] = col[0];
			RGBData[vKeys[iIdx] * 3 + 1] = col[1];
			RGBData[vKeys[iIdx] * 3 + 2] = col[2];
		}
	}

	for (let packetCount = 1; packetCount < 10; packetCount++) {
		let packet: any[] = [];
		packet[0x00] = 0x00;
		packet[0x01] = 0xa1;
		packet[0x02] = packetCount;
		packet[0x03] = packetCount === 1 ? 0x37 : 0x00;
		packet[0x04] = packetCount === 1 ? 0x02 : 0x00;
		packet = packet.concat(RGBData.splice(0, 60));
		hid.write(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3 || (endpoint.interface === 1 && endpoint.usage_page === 0xff01);
}
