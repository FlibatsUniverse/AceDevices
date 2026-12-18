import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/hyperx-alloy-elite-2-keyboard-alt-pid',
	name: 'HyperX Elite 2 RGB',
	vendor: 'hyperx',
	kind: 'keyboard',
	usb: [{ vid: 0x03f0, pid: 0x058f }],
	grid: [21, 7],
	conflicts: ['NGenuity2.exe'],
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
	'MediaPreviousTrack',
	'MediaPlayPause',
	'MediaNextTrack',
	'VOLUME_MUTE',
	'LightBar Led 1',
	'LightBar Led 2',
	'LightBar Led 3',
	'LightBar Led 4',
	'LightBar Led 5',
	'LightBar Led 6',
	'LightBar Led 7',
	'LightBar Led 8',
	'LightBar Led 9',
	'LightBar Led 10',
	'LightBar Led 11',
	'LightBar Led 12',
	'LightBar Led 13',
	'LightBar Led 14',
	'LightBar Led 15',
	'LightBar Led 16',
	'LightBar Led 17',
	'LightBar Led 18',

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
];

const vLedPositions = [
	[15, 0],
	[16, 0],
	[17, 0],
	[18, 0],
	[0, 0],
	[1, 0],
	[2, 0],
	[4, 0],
	[5, 0],
	[6, 0],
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
	[17, 1],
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
	[14, 3],
	[15, 3],
	[16, 3],
	[17, 3],
	[18, 3],
	[19, 3],
	[20, 3],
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
	[17, 4],
	[18, 4],
	[19, 4],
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
	[13, 5],
	[15, 5],
	[17, 5],
	[18, 5],
	[19, 5],
	[20, 5],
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
	[17, 6],
	[19, 6],
];

const vKeymap = [
	120, 123, 124, 114,

	126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143,

	0, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96, 1, 7, 13, 19, 25, 31, 37, 43, 49, 55, 61, 67, 73, 79,
	85, 91, 97, 103, 109, 115, 121, 2, 8, 14, 20, 26, 32, 38, 44, 50, 56, 62, 68, 74, 80, 86, 92, 98, 104, 110, 116, 122,
	3, 9, 15, 21, 27, 33, 39, 45, 51, 57, 63, 69, 81, 105, 111, 117, 4, 10, 16, 22, 28, 34, 40, 46, 52, 58, 64, 82, 94,
	106, 112, 118, 125, 5, 11, 17, 35, 53, 65, 59, 83, 89, 95, 101, 107, 119,
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	sendcolor();
}

export function shutdown() {
	sendcolor(true);
}

function StartPacket() {
	hid.sendReport([0x00, 0x04, 0xf2, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x09], 65);
}

function sendcolor(shutdown = false) {
	StartPacket();

	const red = [168];
	const green = [168];
	const blue = [168];

	for (let iIdx = 0; iIdx < vKeymap.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		red[vKeymap[iIdx]] = color[0];
		green[vKeymap[iIdx]] = color[1];
		blue[vKeymap[iIdx]] = color[2];
	}

	const packet: any[] = [];
	packet[0x00] = 0x00;

	let TotalkeyCount = 145;
	let sentKeys = 0;

	while (TotalkeyCount > 0) {
		const keys = TotalkeyCount >= 16 ? 16 : TotalkeyCount;

		for (let idx = 0; idx < keys; idx++) {
			packet[idx * 4 + 1] = 0x81;
			packet[idx * 4 + 2] = red[sentKeys];
			packet[idx * 4 + 3] = green[sentKeys];
			packet[idx * 4 + 4] = blue[sentKeys];
			TotalkeyCount--;
			sentKeys++;
		}

		hid.sendReport(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}
