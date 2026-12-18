import { hexToRgb } from '../../lib/color';
import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'corsair/corsair-k70-tkl-keyboard',
	name: 'Corsair K70 TKL',
	vendor: 'corsair',
	kind: 'keyboard',
	usb: [
		{ vid: 0x1b1c, pid: 0x1b73 },
		{ vid: 0x1b1c, pid: 0x1bb9 },
	],
	grid: [22, 8],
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

let endpointVal;
let savedStartUpValue: any = true;
let errors = 0;
const readpacket: any[] = [];
export function init(): void {
	writeHex('00 08 01 03 00 02', 1025);

	if (savedStartUpValue) {
		writeHex('00 08 01 6D 00 E8 03', 1025);
		writeHex('00 08 01 02 00 E8 03', 1025);
		writeHex('00 08 02 6E', 1025);
		writeHex(`00 08 0D 00 22`, 1025);
		endpointVal = 0;
	} else {
		writeHex('00 08 01 6D 00 E8 03', 1025);
		writeHex('00 08 01 02 00 E8 03', 1025);
		writeHex('00 08 02 6E', 1025);
		writeHex(`00 08 0D 00 0F`, 1025);
		writeHex(`00 08 0D 01 22`, 1025);
		endpointVal = 1;
	}
}

export function shutdown() {
	writeHex('00 08 01 03 00 01', 1025);
	hid.read(readpacket, 1025);
}

const vKeys = [
	119, 122, 120, 121, -1, -3, 124, 109, 110, 98, 37, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 49, 26,
	27, 28, 29, 30, 31, 32, 33, 34, 35, 41, 42, 38, 69, 70, 71, 39, 16, 22, 4, 17, 19, 24, 20, 8, 14, 15, 43, 44, 45, 72,
	73, 74, 53, 0, 18, 3, 5, 6, 7, 9, 10, 11, 47, 48, 36, 102, 25, 23, 2, 21, 1, 13, 12, 50, 51, 52, 106, 78, 101, 104,
	103, 40, 107, 118, 97, 105, 76, 77, 75, 96, 46,
];

const vKeyNames = [
	'MediaStop',
	'MediaPreviousTrack',
	'MediaPlayPause',
	'MediaNextTrack',
	'Logo 1',
	'Logo 2',
	'Profile',
	'Brightness',
	'Lock',
	'VOLUME_MUTE',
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
	'Enter',
	'Left Shift',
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
	'ISO #',
	'ISO <',
];

const vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[7, 0],
	[8, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[0, 1],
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
	[14, 3],
	[15, 3],
	[16, 3],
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
	[0, 5],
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
	[13, 5],
	[15, 5],
	[0, 6],
	[1, 6],
	[2, 6],
	[6, 6],
	[10, 6],
	[11, 6],
	[12, 6],
	[13, 6],
	[14, 6],
	[15, 6],
	[16, 6],

	[2, 5],
	[13, 4],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	let packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 0x06;
	packet[0x03] = endpointVal;
	packet[0x04] = 0x85;
	packet[0x05] = 1;
	packet[0x06] = 0x00;
	packet[0x07] = 0x00;
	packet[0x08] = 0x12;

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		var mxPxColor;

		if (shutdown) {
			mxPxColor = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		packet[22 + vKeys[iIdx] * 3] = mxPxColor[0];
		packet[22 + vKeys[iIdx] * 3 + 1] = mxPxColor[1];
		packet[22 + vKeys[iIdx] * 3 + 2] = mxPxColor[2];
	}

	hid.write(packet, 1025);

	packet[3] = 0x00;
	packet = hid.read(packet, 1025);

	if (packet[3] == 3) {
		errors += 1;

		if (errors > 1) {
			errors = 0;

			writeHex(`00 08 05 ${savedStartUpValue}`, 1025);
			savedStartUpValue = savedStartUpValue == 1 ? 0 : 1;
			log('Selected Lighting Handle: ' + savedStartUpValue);
			init();
		}
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
