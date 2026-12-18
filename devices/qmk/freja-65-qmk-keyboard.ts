import { hexToRgb } from '../../lib/color';
import { QmkLink } from '../../lib/qmk';

export const manifest: Manifest = {
	id: 'qmk/freja-65-qmk-keyboard',
	name: 'Freja 65 Keyboard',
	vendor: 'qmk',
	kind: 'keyboard',
	usb: [{ vid: 0x5453, pid: 0x0067 }],
	grid: [15, 5],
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

const vKeys = [
	54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 28,
	27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 53, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 52, 51, 50,
	49, 48, 47, 46, 45, 44, 43, 42,

	89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 69, 70, 88, 71, 87, 72, 86, 85, 84, 83, 82, 81, 80, 79, 78, 77,
	76, 75, 74, 73,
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
	'-',
	'+',
	'Backspace',
	'Print Screen',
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
	'Enter',
	'Page Up',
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
	'Page Down',
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'Space 1',
	'Space 2',
	'Right Alt',
	'Fn',
	'Right Ctrl',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',

	'Underglow Led 1',
	'Underglow Led 2',
	'Underglow Led 3',
	'Underglow Led 4',
	'Underglow Led 5',
	'Underglow Led 6',
	'Underglow Led 7',
	'Underglow Led 8',
	'Underglow Led 9',
	'Underglow Led 10',
	'Underglow Led 11',
	'Underglow Led 12',
	'Underglow Led 13',
	'Underglow Led 14',
	'Underglow Led 15',
	'Underglow Led 16',
	'Underglow Led 17',
	'Underglow Led 18',
	'Underglow Led 19',
	'Underglow Led 20',
	'Underglow Led 21',
	'Underglow Led 22',
	'Underglow Led 23',
	'Underglow Led 24',
	'Underglow Led 25',
	'Underglow Led 26',
	'Underglow Led 27',
	'Underglow Led 28',
	'Underglow Led 29',
	'Underglow Led 30',
	'Underglow Led 31',
	'Underglow Led 32',
	'Underglow Led 33',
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
	[13, 3],
	[14, 3],
	[0, 4],
	[1, 4],
	[2, 4],
	[5, 4],
	[6, 4],
	[9, 4],
	[10, 4],
	[11, 4],
	[12, 4],
	[13, 4],
	[14, 4],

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
	[14, 2],
	[0, 3],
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
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

const qmk = new QmkLink(Version(), sendColors);

export function init(): void {
	leds.setControllable(vKeyNames, vKeyPositions);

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

function grabColors(overrideColor?: any) {
	const rgbdata: any[] = [];

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		let color;

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iLedIdx = vKeys[iIdx] * 3;
		rgbdata[iLedIdx] = color[0];
		rgbdata[iLedIdx + 1] = color[1];
		rgbdata[iLedIdx + 2] = color[2];
	}

	let count = 0;

	for (let i = 0; i < rgbdata.length; i++) {
		count += rgbdata[i];
	}
	const brightness = Math.min(0.6, Math.max(0.1, 1 - count / 60000));

	for (let i = 0; i < rgbdata.length; i++) {
		rgbdata[i] *= brightness;
	}

	return rgbdata;
}

function sendColors(overrideColor?: any) {
	const rgbdata = grabColors(overrideColor);

	const LedsPerPacket = 9;
	let BytesSent = 0;
	let BytesLeft = rgbdata.length;

	while (BytesLeft > 0) {
		const BytesToSend = Math.min(LedsPerPacket * 3, BytesLeft);
		StreamLightingData(Math.floor(BytesSent / 3), rgbdata.splice(0, BytesToSend));

		BytesLeft -= BytesToSend;
		BytesSent += BytesToSend;
	}
}

function StreamLightingData(StartLedIdx?: any, RGBData?: any) {
	const packet = [0x00, 0x24, StartLedIdx, Math.floor(RGBData.length / 3)].concat(RGBData);
	hid.write(packet, 33);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
