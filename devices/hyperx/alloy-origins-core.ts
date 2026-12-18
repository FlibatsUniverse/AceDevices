import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/alloy-origins-core',
	name: 'HyperX Alloy Origins Core',
	vendor: 'hyperx',
	kind: 'keyboard',
	usb: [
		{ vid: 0x0951, pid: 0x16e6 },
		{ vid: 0x03f0, pid: 0x098f },
	],
	grid: [17, 6],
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
];

const vLedPositions = [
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
	[13, 3],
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
	[13, 4],
	[15, 4],
	[0, 5],
	[1, 5],
	[2, 5],
	[6, 5],
	[10, 5],
	[11, 5],
	[12, 5],
	[13, 5],
	[14, 5],
	[15, 5],
	[16, 5],
];

const vKeymap = [
	0, 1, 2, 3, 4, 5, 6, 7, 48, 49, 50, 51, 52, 53, 54, 55, 8, 9, 10, 11, 12, 13, 14, 15, 16, 56, 57, 58, 59, 60, 61, 62,
	63, 17, 18, 19, 20, 21, 22, 23, 24, 64, 65, 66, 67, 68, 69, 70, 71, 72, 25, 26, 27, 28, 29, 30, 31, 32, 73, 74, 75,
	76, 78, 33, 35, 36, 37, 38, 39, 40, 79, 80, 81, 82, 84, 85, 41, 42, 43, 45, 86, 87, 88, 89, 90, 91, 92,
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.write([0x00, 0x10], 65);
	hid.write([0x00, 0x15], 65);
	hid.write([0x00, 0x13, 0x10, 0x00, 0x32], 65);
	hid.write([0x00, 0x13, 0x20, 0x00, 0x32], 65);
	hid.write([0x00, 0x13, 0x30, 0x00, 32], 65);
	hid.write([0x00, 0x14, 0x01], 65);
	hid.write([0x00, 0x95, 0x00, 0x00, 0x01, 0x01], 65);
	hid.write([0x00, 0x15], 65);
	hid.write([0x00, 0x20, 0x01], 65);

	for (let i = 1; i < 14; i++) {
		hid.write([0x00, 0xb0, 0x01, i, 0x3c], 65);
	}

	hid.write([0x00, 0x94, 0x01, 0x00, 0x05], 65);

	for (let i = 1; i < 14; i++) {
		hid.write([0x00, 0xb0, 0x01, i, 0x3c], 65);
	}
}

export function render(): void {
	sendColor();
}

export function shutdown() {
	sendColor(true);
}

function sendColor(shutdown = false) {
	const red = new Array(130).fill(0);
	const green = new Array(130).fill(0);
	const blue = new Array(130).fill(0);
	let RGBData: any[] = [];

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

	for (let i = 0; i < 10; i++) {
		RGBData.push(...green.splice(0, 6));
		RGBData = RGBData.concat([0x00, 0x00]);
		RGBData.push(...green.splice(0, 6));
		RGBData = RGBData.concat([0x00, 0x00]);
		RGBData.push(...red.splice(0, 6));
		RGBData = RGBData.concat([0x00, 0x00]);
		RGBData.push(...red.splice(0, 6));
		RGBData = RGBData.concat([0x00, 0x00]);
		RGBData.push(...blue.splice(0, 6));
		RGBData = RGBData.concat([0x00, 0x00]);
		RGBData.push(...blue.splice(0, 6));
		RGBData = RGBData.concat([0x00, 0x00]);
	}

	let TotalkeyCount = 128;
	let sentPackets = 0;

	while (TotalkeyCount > 0) {
		const keys = TotalkeyCount >= 20 ? 20 : TotalkeyCount;

		let packet = [0x00, 0xa2, sentPackets, 0x00, keys * 3];

		packet = packet.concat(RGBData.splice(0, keys * 3));
		TotalkeyCount -= keys;
		sentPackets++;
		hid.write(packet, 65);
	}
}
export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
