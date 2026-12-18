import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-k65-mini-keyboard',
	name: 'Corsair K65 Mini',
	vendor: 'corsair',
	kind: 'keyboard',
	usb: [
		{ vid: 0x1b1c, pid: 0x1baf },
		{ vid: 0x1b1c, pid: 0x1bcf },
		{ vid: 0x1b1c, pid: 0x1bc3 },
		{ vid: 0x1b1c, pid: 0x1bbd },
	],
	grid: [14, 7],
	conflicts: [],
	controls: [
		{
			property: 'startupMode',
			group: '',
			label: 'Start Up Mode',
			type: 'boolean',
			default: 'true',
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

declare let startupMode: any;
declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

let endpointVal;
let savedStartUpValue = 1;

const vKeys = [
	37, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 41, 42, 38, 39, 16, 22, 4, 17, 19, 24, 20, 8, 14, 15, 43, 44, 45, 53, 0,
	18, 3, 5, 6, 7, 9, 10, 11, 47, 48, 36, 102, 25, 23, 2, 21, 1, 13, 12, 50, 51, 52, 106, 101, 104, 103, -4, 40, -3, 107,
	118, 97, 105, 96, 46,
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
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'Space Left',
	'Space',
	'Space Right',
	'Right Alt',
	'Fn',
	'Menu',
	'Right Ctrl',
	'ISO #',
	'ISO <',
];

const vKeyPositions = [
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
	[0, 6],
	[1, 6],
	[2, 6],
	[4, 6],
	[6, 6],
	[8, 6],
	[10, 6],
	[11, 6],
	[12, 6],
	[13, 6],

	[2, 5],
	[12, 4],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	hid.write([0x00, 0x08, 0x01, 0x03, 0x00, 0x02], 1025);

	if (savedStartUpValue) {
		hid.write([0x00, 0x08, 0x02, 0x6e], 1025);
		hid.write([0x00, 0x08, 0x0d, 0x01, 0x22], 1025);
		endpointVal = 1;
	} else {
		hid.write([0x00, 0x08, 0x02, 0x6e], 1025);
		hid.write([0x00, 0x08, 0x0d, 0x00, 0x22], 1025);
		endpointVal = 0;
	}

	savedStartUpValue = startupMode;
}

export function render(): void {
	if (savedStartUpValue != startupMode) {
		init();
	}

	sendColors();
}

export function shutdown() {
	hid.write([0x00, 0x08, 0x01, 0x03, 0x00, 0x01], 1025);
}

function sendColors(shutdown = false) {
	let packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 0x06;
	packet[0x03] = endpointVal;
	packet[0x04] = 0x73;
	packet[0x05] = 0x01;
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
		const packet: any[] = [];

		packet[1] = 0x08;
		packet[2] = 0x05;
		packet[3] = savedStartUpValue;

		hid.write(packet, 1025);
		savedStartUpValue = savedStartUpValue == 1 ? 0 : 1;
		log('Selected Lighting Handle: ' + savedStartUpValue);
		init();
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
