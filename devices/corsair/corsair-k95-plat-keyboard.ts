import { hexToRgb } from '../../lib/color';
import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'corsair/corsair-k95-plat-keyboard',
	name: 'Corsair K95 Plat',
	vendor: 'corsair',
	kind: 'keyboard',
	usb: [{ vid: 0x1b1c, pid: 0x1b2d }],
	grid: [24, 8],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			group: 'lighting',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '009bde',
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
			default: '009bde',
		},
		{
			property: 'layout',
			group: '',
			label: 'Keyboard Layout',
			type: 'combobox',
			values: ['ANSI', 'ISO'],
			default: 'ANSI',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let layout: any;
let CORSAIR_COMMAND_WRITE = 0x07;

let CORSAIR_COMMAND_STREAM = 0x7f;
let CORSAIR_PROPERTY_LIGHTING_CONTROL = 0x05;
let CORSAIR_LIGHTING_CONTROL_HARDWARE = 0x01;
let CORSAIR_LIGHTING_CONTROL_SOFTWARE = 0x02;
let CORSAIR_PROPERTY_SUBMIT_KEYBOARD_COLOR_24 = 0x28;
let CORSAIR_PROPERTY_SPECIAL_FUNCTION = 0x04;

export function init(): void {
	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_SPECIAL_FUNCTION;
	packet[0x03] = CORSAIR_LIGHTING_CONTROL_SOFTWARE;
	packet[0x05] = 0x03;
	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_LIGHTING_CONTROL;
	packet[0x03] = CORSAIR_LIGHTING_CONTROL_SOFTWARE;
	packet[0x05] = 0x03;
	hid.write(packet, 65);

	InitScanCodes();
}

let savedLayout;
let SkippedKeys_ANSI = [63, 65, 66, 81, 83, 85, 111, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129];

let SkippedKeys_ISO = [63, 65, 66, 80, 83, 85, 111, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129];
const LayoutDict = {
	ANSI: SkippedKeys_ANSI,
	ISO: SkippedKeys_ISO,
};

function InitScanCodes() {
	writeHex('00 07 05 08 00 01', 65);
	savedLayout = layout;
	log(`Setting layout to ${savedLayout}`);

	let ScanCodes: any[] = [];

	for (let ScanCode = 0; ScanCode < 120 + LayoutDict[layout].length && ScanCode < 0x84; ScanCode++) {
		if (LayoutDict[layout].includes(ScanCode)) {
			continue;
		}

		ScanCodes.push(ScanCode);
		ScanCodes.push(0xc0);
	}

	for (let packetCount = 0; packetCount < 4; packetCount++) {
		let packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0x07;
		packet[2] = 0x40;
		packet[3] = packetCount == 3 ? 0x19 : 0x1e;
		packet[4] = 0x00;
		packet = packet.concat(ScanCodes.splice(0, 60));
		hid.write(packet, 65);
	}
}
export function shutdown() {
	let red = [168];
	let green = [168];
	let blue = [168];

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		let iPxX = vKeyPositions[iIdx][0];
		let iPxY = vKeyPositions[iIdx][1];
		leds.color(iPxX, iPxY);
		red[vKeys[iIdx]] = 255;
		green[vKeys[iIdx]] = 0;
		blue[vKeys[iIdx]] = 0;
	}

	StreamPacket(1, 60, red.splice(0, 60));
	StreamPacket(2, 60, red.splice(0, 60));
	StreamPacket(3, 48, red.splice(0, 48));
	SubmitKbColors(1, 3, 1);

	StreamPacket(1, 60, green.splice(0, 60));
	StreamPacket(2, 60, green.splice(0, 60));
	StreamPacket(3, 48, green.splice(0, 48));
	SubmitKbColors(2, 3, 1);

	StreamPacket(1, 60, blue.splice(0, 60));
	StreamPacket(2, 60, blue.splice(0, 60));
	StreamPacket(3, 48, blue.splice(0, 48));
	SubmitKbColors(3, 3, 2);

	let packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_LIGHTING_CONTROL;
	packet[0x03] = CORSAIR_LIGHTING_CONTROL_HARDWARE;

	packet[0x05] = 0x03;

	hid.write(packet, 65);
}

function StreamPacket(packet_id?: any, data_sz?: any, data?: any) {
	let packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_STREAM;
	packet[0x02] = packet_id;
	packet[0x03] = data_sz;
	packet[0x04] = 0;

	packet = packet.concat(data);

	hid.write(packet, 65);
}

function SubmitKbColors(color_channel?: any, packet_count?: any, finish_val?: any) {
	let packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_SUBMIT_KEYBOARD_COLOR_24;
	packet[0x03] = color_channel;
	packet[0x04] = packet_count;
	packet[0x05] = finish_val;

	hid.write(packet, 65);
}

var vKeys = [
	125, 137, 8, 59, 20, 10, 0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 6, 18, 30, 42, 32, 44, 56, 68, 22, 1, 13,
	25, 37, 49, 61, 73, 85, 97, 109, 121, 133, 7, 31, 54, 66, 78, 80, 92, 104, 116, 34, 2, 14, 26, 38, 50, 62, 74, 86, 98,
	110, 122, 134, 90, 102, 43, 55, 67, 9, 21, 33, 128, 46, 3, 15, 27, 39, 51, 63, 75, 87, 99, 111, 123, 135, 126, 57, 69,
	81, 58, 4, 28, 40, 52, 64, 76, 88, 100, 112, 124, 136, 79, 103, 93, 105, 117, 140, 70, 5, 17, 29, 53, 89, 101, 113,
	91, 115, 127, 139, 129, 141,

	16, 114,

	144, 145, 146, 158, 160, 147, 148, 149, 150, 151, 152, 153, 154, 155, 159, 162, 161, 156, 157,
];

var vKeyPositions = [
	[3, 1],
	[4, 1],
	[5, 1],
	[18, 1],
	[18, 1],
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
	[14, 1],
	[15, 1],
	[16, 1],
	[17, 1],
	[18, 1],
	[19, 1],
	[20, 1],
	[21, 1],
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
	[21, 2],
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
	[17, 3],
	[18, 3],
	[19, 3],
	[20, 3],
	[21, 3],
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
	[14, 4],
	[18, 4],
	[19, 4],
	[20, 4],
	[0, 5],
	[1, 5],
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
	[16, 5],
	[18, 5],
	[19, 5],
	[20, 5],
	[21, 5],
	[0, 6],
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
	[18, 6],
	[20, 6],

	[2, 5],
	[13, 4],

	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[16, 0],
	[17, 0],
	[18, 0],
	[19, 0],
	[20, 0],
	[21, 0],
];

let vKeyNames = [
	'Profile',
	'Brightness',
	'Lock',
	'Logo',
	'Mute',
	'G1',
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
	'MediaStop',
	'MediaRewind',
	'MediaPlayPause',
	'MediaFastForward',
	'G2',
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
	'G3',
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
	'Num 7',
	'Num 8',
	'Num 9',
	'Num +',
	'G4',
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
	'Num 4',
	'Num 5',
	'Num 6',
	'G5',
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
	'Num 1',
	'Num 2',
	'Num 3',
	'Num Enter',
	'G6',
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

	'ISO #',
	'ISO <',

	'Lightbar Lightbar Led 1',
	'Lightbar Led 2',
	'Lightbar Led 3',
	'Lightbar Led 4',
	'Lightbar Led 5',
	'Lightbar Led 6',
	'Lightbar Led 7',
	'Lightbar Led 8',
	'Lightbar Led 9',
	'Lightbar Led 10',
	'Lightbar Led 11',
	'Lightbar Led 12',
	'Lightbar Led 13',
	'Lightbar Led 14',
	'Lightbar Led 15',
	'Lightbar Led 16',
	'Lightbar Led 17',
	'Lightbar Led 18',
	'Lightbar Led 19',
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function render(): void {
	if (savedLayout != layout) {
		InitScanCodes();
	}

	sendColors();
}

function sendColors(shutdown = false) {
	let red = [168];
	let green = [168];
	let blue = [168];

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		let iPxX = vKeyPositions[iIdx][0];
		let iPxY = vKeyPositions[iIdx][1];
		var mxPxColor;

		if (shutdown) {
			mxPxColor = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		red[vKeys[iIdx]] = mxPxColor[0];
		green[vKeys[iIdx]] = mxPxColor[1];
		blue[vKeys[iIdx]] = mxPxColor[2];
	}

	StreamPacket(1, 60, red.splice(0, 60));
	StreamPacket(2, 60, red.splice(0, 60));
	StreamPacket(3, 48, red.splice(0, 48));
	SubmitKbColors(1, 3, 1);

	StreamPacket(1, 60, green.splice(0, 60));
	StreamPacket(2, 60, green.splice(0, 60));
	StreamPacket(3, 48, green.splice(0, 48));
	SubmitKbColors(2, 3, 1);

	StreamPacket(1, 60, blue.splice(0, 60));
	StreamPacket(2, 60, blue.splice(0, 60));
	StreamPacket(3, 48, blue.splice(0, 48));
	SubmitKbColors(3, 3, 2);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
