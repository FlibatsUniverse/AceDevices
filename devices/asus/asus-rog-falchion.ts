import { writeHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-rog-falchion',
	name: 'Asus ROG Falchion',
	vendor: 'asus',
	kind: 'keyboard',
	usb: [
		{ vid: 0x0b05, pid: 0x193c },
		{ vid: 0x0b05, pid: 0x193e },
	],
	grid: [15, 6],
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

const vKeys = [
	0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 104, 112, 1, 9, 17, 25, 33, 41, 49, 57, 65, 73, 81, 89, 97, 105,
	113, 2, 10, 18, 26, 34, 42, 50, 58, 66, 74, 82, 90, 98, 106, 114, 3, 11, 19, 27, 35, 43, 51, 59, 67, 75, 83, 91, 99,
	107, 115, 4, 12, 20, 52, 76, 84, 92, 100, 108, 116,
];

const vKeyNames = [
	'Esc',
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
	'Page Up',
	'Left Shift',
	'ISO\\',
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
	'Page Down',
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

const vKeyPositions = [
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
	[13, 3],
	[14, 3],
	[0, 5],
	[1, 5],
	[2, 5],
	[6, 5],
	[9, 4],
	[10, 5],
	[11, 5],
	[12, 5],
	[13, 5],
	[14, 5],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {}

export function shutdown() {
	writeHex(
		'00 51 2C 04 00 48 64 00 00 02 07 0E F5 00 FF 1D 00 06 FF 2B 00 FA FF 39 01 FF 00 48 FF F6 00 56 FF 78 07 64 FF 00 0D',
		65,
	);
	writeHex('00 50 55', 65);
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	const RGBData = new Array(600).fill(255);
	let TotalLedCount = 144;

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

		RGBData[iIdx * 4 + 0] = vKeys[iIdx];
		RGBData[iIdx * 4 + 1] = col[0];
		RGBData[iIdx * 4 + 2] = col[1];
		RGBData[iIdx * 4 + 3] = col[2];
	}

	let packetCount = 0;

	while (TotalLedCount > 0) {
		const ledsToSend = TotalLedCount >= 15 ? 15 : TotalLedCount;

		let packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0xc0;
		packet[2] = 0x81;
		packet[3] = 0x90 - 0x0f * packetCount++;
		packet[4] = 0x00;
		packet = packet.concat(RGBData.splice(0, ledsToSend * 4));
		hid.write(packet, 65);

		TotalLedCount -= ledsToSend;
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
