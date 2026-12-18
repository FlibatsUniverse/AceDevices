import { hexToRgb } from '../../lib/color';
import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'corsair/corsair-k60-pro-keyboard',
	name: 'Corsair K60 Pro',
	vendor: 'corsair',
	kind: 'keyboard',
	usb: [{ vid: 0x1b1c, pid: 0x1ba0 }],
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

export function init(): void {
	writeHex('00 08 01 03 00 02', 65);
	writeHex('00 08 0D 00 01', 65);
}

export function shutdown() {
	const packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = 8;
	packet[0x02] = 1;
	packet[0x03] = 3;
	packet[0x04] = 0;
	packet[0x05] = 1;
	hid.write(packet, 65);
}

const vKeys = [
	37, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 49, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 41, 42,
	38, 69, 70, 71, 79, 80, 81, 82, 39, 16, 22, 4, 17, 19, 24, 20, 8, 14, 15, 43, 44, 45, 72, 73, 74, 91, 92, 93, 83, 53,
	0, 18, 3, 5, 6, 7, 9, 10, 11, 47, 48, 36, 88, 89, 90, 102, 25, 23, 2, 21, 1, 13, 12, 50, 51, 52, 106, 78, 85, 86, 87,
	84, 101, 104, 103, 40, 107, 108, 97, 105, 76, 77, 75, 94, 95,

	96, 46,
];

const vKeyPositions = [
	[1, 1],
	[3, 1],
	[4, 1],
	[5, 1],
	[6, 1],
	[7, 1],
	[8, 1],
	[9, 1],
	[10, 1],
	[12, 1],
	[13, 1],
	[14, 1],
	[15, 1],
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
	[18, 2],
	[19, 2],
	[20, 2],
	[21, 2],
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
	[1, 5],
	[3, 5],
	[4, 5],
	[5, 5],
	[6, 5],
	[7, 5],
	[8, 5],
	[9, 5],
	[10, 5],
	[11, 5],
	[12, 5],
	[14, 5],
	[16, 5],
	[18, 5],
	[19, 5],
	[20, 5],
	[21, 5],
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
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

function sendInitalPacket(data?: any) {
	let packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = 8;
	packet[0x02] = 6;
	packet[0x03] = 0;
	packet[0x04] = 0x71;
	packet[0x05] = 0x01;
	packet[0x06] = 0;
	packet[0x07] = 0;
	packet[0x08] = 0;
	packet[0x09] = 0;
	packet[10] = 0;
	packet[11] = 0;

	packet = packet.concat(data);

	hid.write(packet, 65);
	hid.read(packet, 65);
}

function StreamDoublePacket(data1?: any, data2?: any, space1?: any, space2?: any) {
	let packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = 8;
	packet[0x02] = 7;
	packet[0x03] = 0;

	packet = packet.concat(new Array(space1).fill(0));
	packet = packet.concat(data1);
	packet = packet.concat(new Array(space2).fill(0));
	packet = packet.concat(data2);

	hid.write(packet, 65);
	hid.read(packet, 65);
}

function StreamPacket(space?: any, data?: any) {
	let packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = 8;
	packet[0x02] = 7;
	packet[0x03] = 0;
	packet = packet.concat(new Array(space).fill(0));
	packet = packet.concat(data);

	hid.write(packet, 65);
	hid.read(packet, 65);
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	const red = new Array(120).fill(0);
	const green = new Array(120).fill(0);
	const blue = new Array(120).fill(0);
	new Array(900).fill(0);

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		red[vKeys[iIdx]] = col[0];
		green[vKeys[iIdx]] = col[1];
		blue[vKeys[iIdx]] = col[2];
	}

	sendInitalPacket(red.splice(0, 53));
	StreamPacket(0, red.splice(0, 55));
	StreamDoublePacket(red.splice(0, 1), green.splice(0, 52), 4, 4);
	StreamPacket(0, green.splice(0, 56));
	StreamDoublePacket(green.splice(0, 1), blue.splice(0, 51), 5, 4);
	StreamPacket(0, blue.splice(0, 57));
	StreamPacket(6, blue.splice(0, 1));
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
