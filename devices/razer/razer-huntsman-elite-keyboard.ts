import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-huntsman-elite-keyboard',
	name: 'Razer Huntsman Elite',
	vendor: 'razer',
	kind: 'keyboard',
	usb: [{ vid: 0x1532, pid: 0x0226 }],
	grid: [24, 9],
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
	[15, 0],
	[16, 0],
	[17, 0],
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
	[10, 1],
	[21, 1],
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
	[10, 2],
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
	[14, 3],
	[18, 3],
	[19, 3],
	[10, 3],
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
	[14, 4],
	[16, 4],
	[18, 4],
	[19, 4],
	[10, 4],
	[21, 4],
	[1, 5],
	[2, 5],
	[3, 5],
	[7, 5],
	[11, 5],
	[12, 5],
	[13, 5],
	[14, 5],
	[15, 5],
	[16, 5],
	[17, 5],
	[18, 5],
	[10, 5],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

const LightbarMap = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[10, 0],
	[11, 0],
	[13, 0],
	[14, 0],
	[15, 0],
	[17, 0],
	[18, 0],
	[21, 0],

	[22, 2],
	[22, 3],
	[22, 4],

	[0, 2],
	[0, 3],
	[0, 4],

	[0, 6],
	[1, 6],
	[2, 6],
	[3, 6],
	[4, 6],
	[6, 6],
	[7, 6],
	[8, 6],
	[10, 6],
	[11, 6],
	[13, 6],
	[14, 6],
	[15, 6],
	[17, 6],
	[18, 6],
	[21, 6],

	[0, 6],
	[0, 7],

	[0, 8],
	[1, 8],
	[2, 8],
	[3, 8],
	[4, 8],
	[5, 8],
	[6, 8],
	[7, 8],
	[8, 8],
	[9, 8],
	[10, 8],
	[11, 8],
	[12, 8],
	[14, 8],
	[15, 8],
	[17, 8],

	[18, 8],
	[20, 8],
	[21, 8],
	[22, 8],
];

function sendLightbar(idx?: any, shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x3f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x4a;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[11] = idx + 6;
	packet[13] = 0x16;

	let count;

	if (idx === 2) {
		count = 20;
	} else {
		count = 19;
	}

	for (let iIdx = 0; iIdx < count; iIdx++) {
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			const position = LightbarMap[iIdx + idx * 20];
			col = leds.color(position[0], position[1]);
		}

		const iLedIdx = iIdx * 3 + 14;
		packet[iLedIdx] = col[0];
		packet[iLedIdx + 1] = col[1];
		packet[iLedIdx + 2] = col[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

function SendPacket(idx?: any, shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x3f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x4a;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[11] = idx;
	packet[13] = 0x16;

	for (let iIdx = 0; iIdx < 24; iIdx++) {
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iIdx, idx);
		}

		const iLedIdx = iIdx * 3 + 14;
		packet[iLedIdx] = col[0];
		packet[iLedIdx + 1] = col[1];
		packet[iLedIdx + 2] = col[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

function Apply() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x3f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x0c;
	packet[7] = 0x0f;
	packet[8] = 0x02;
	packet[11] = 0x08;

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

export function render(): void {
	SendPacket(0);
	SendPacket(1);
	SendPacket(2);
	SendPacket(3);
	SendPacket(4);
	SendPacket(5);

	sendLightbar(0);
	sendLightbar(1);
	sendLightbar(2);

	Apply();
}

export function shutdown() {
	SendPacket(0, true);
	SendPacket(1, true);
	SendPacket(2, true);
	SendPacket(3, true);
	SendPacket(4, true);
	SendPacket(5, true);
	SendPacket(6, true);
	SendPacket(7, true);
	SendPacket(8, true);
	Apply();
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2 && endpoint.usage === 0x0002;
}
