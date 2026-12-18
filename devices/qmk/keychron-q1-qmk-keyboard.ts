import { QmkLink, sendQmkColors } from '../../lib/qmk';

export const manifest: Manifest = {
	id: 'qmk/keychron-q1-qmk-keyboard',
	name: 'Keychron Q1 QMK Keyboard',
	vendor: 'qmk',
	kind: 'keyboard',
	usb: [
		{ vid: 0x3434, pid: 0x0107 },
		{ vid: 0x3434, pid: 0x0109 },
	],
	grid: [21, 6],
	conflicts: [],
	controls: [
		{
			property: 'shutdownMode',
			group: 'lighting',
			label: 'Shutdown Mode',
			type: 'combobox',
			values: ['Ace', 'Hardware'],
			default: 'Ace',
		},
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

declare let shutdownMode: any;
declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

function Version() {
	return '1.1.4';
}

let vKeyNames: any[] = [];
let vKeyPositions: any[] = [];
let vKeys: any[] = [];

const vKeysANSI = [
	0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
	32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60,
	61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81,
];
const vKeyNamesANSI = [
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
	'Del',
	'Encoder Knob',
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
	'-',
	'+',
	'Backspace',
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
	',',
	'Enter',
	'Home',
	'Left Shift',
	'Z',
	'X',
	'C',
	'V',
	'B',
	'N',
	'M',
	'<',
	'>',
	'/',
	'Right Shift',
	'Up Arrow',
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'Space',
	'Right Alt',
	'Fn',
	'Right Win',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',
];

const vKeyPositionsANSI = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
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
	[14, 3],
	[0, 4],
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
	[0, 5],
	[1, 5],
	[2, 5],
	[6, 5],
	[9, 5],
	[10, 5],
	[11, 5],
	[12, 5],
	[13, 5],
	[14, 5],
];

const vKeysISO = [
	0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 39, 31,
	32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60,
	61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82,
];
const vKeyNamesISO = [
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
	'Del',
	'Knob',
	'|',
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
	'+',
	'\\',
	'Backspace',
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
	'Å',
	'¨',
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
	'Ø',
	'Æ',
	"'",
	'Enter',
	'Home',
	'Left Shift',
	'ISO_<',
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
	'Right Ctrl',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',
];

const vKeyPositionsISO = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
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
	[14, 2],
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
	[13, 1],
	[14, 3],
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
	[12, 4],
	[13, 4],
	[0, 5],
	[1, 5],
	[2, 5],
	[5, 5],
	[9, 5],
	[10, 5],
	[11, 5],
	[12, 5],
	[13, 5],
	[14, 5],
];

export function ledNames() {
	return vKeyNamesANSI;
}

export function ledPositions() {
	return vKeyPositionsANSI;
}

const qmk = new QmkLink(Version(), sendColors);

export function init(): void {
	if ([0x0107].includes(hid.productId())) {
		vKeyNames = vKeyNamesANSI;
		vKeyPositions = vKeyPositionsANSI;
		vKeys = vKeysANSI;

		log(`Layout changed to ANSI`);
		leds.setControllable(vKeyNames, vKeyPositions);
	} else {
		vKeyNames = vKeyNamesISO;
		vKeyPositions = vKeyPositionsISO;
		vKeys = vKeysISO;

		log(`Layout changed to ISO`);
		leds.setControllable(vKeyNames, vKeyPositions);
	}

	qmk.start();
}

export function render(): void {
	sendColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		if (shutdownMode === 'Ace') {
			sendColors(shutdownColor);
		} else {
			qmk.effectDisable();
		}
	}
}

function sendColors(overrideColor?: any) {
	sendQmkColors(vKeys, vKeyPositions, overrideColor, LightingMode === 'Forced' ? forcedColor : undefined);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
