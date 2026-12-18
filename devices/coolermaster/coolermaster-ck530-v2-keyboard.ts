import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'coolermaster/coolermaster-ck530-v2-keyboard',
	name: 'CoolerMaster CK530 V2',
	vendor: 'coolermaster',
	kind: 'keyboard',
	usb: [{ vid: 0x2516, pid: 0x0147 }],
	grid: [19, 7],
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
	'Right Win',
	'Menu',
	'Right Ctrl',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',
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
	[17, 0],
	[1, 1],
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
	[1, 5],
	[2, 5],
	[3, 5],
	[6, 5],
	[11, 5],
	[12, 5],
	[13, 5],
	[14, 5],
	[15, 5],
	[16, 5],
	[17, 5],
];
const vKeys = [
	6, 21, 27, 34, 41, 55, 62, 69, 76, 83, 90, 97, 104, 111, 125, 7, 15, 22, 28, 35, 42, 49, 56, 63, 70, 77, 84, 91, 105,
	112, 119, 126, 8, 16, 23, 29, 36, 43, 50, 57, 64, 71, 78, 85, 92, 106, 113, 120, 127, 17, 24, 30, 37, 44, 51, 58, 65,
	72, 79, 86, 107, 10, 18, 25, 31, 38, 45, 52, 59, 66, 73, 80, 108, 122, 11, 12, 19, 46, 74, 81, 88, 109, 116, 123, 130,
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.write([0x00, 0x51, 0x00, 0x00, 0x00, 0x05], 65);
}

export function render(): void {
	SendColors();
	SendCommits();
}

export function shutdown() {
	hid.write([0x00, 0x41, 0x80], 65);
	hid.write([0x00, 0x51, 0x28, 0x00, 0x00, 0x01], 65);
}

function SendColors(shutdown = false) {
	const RGBData: any[] = [];

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let mxPxColor;

		if (shutdown) {
			mxPxColor = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		RGBData[vKeys[iIdx] * 3] = mxPxColor[0];
		RGBData[vKeys[iIdx] * 3 + 1] = mxPxColor[1];
		RGBData[vKeys[iIdx] * 3 + 2] = mxPxColor[2];
	}

	hid.write([0x00, 0x56, 0x81, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x0a, 0x00, 0x00, 0x00, 0xbb, 0xbb, 0xbb, 0xbb], 65);

	let InitColorPacket = [
		0x00, 0x56, 0x83, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x80, 0x01, 0x00, 0xc1, 0x00, 0x00, 0x00, 0x00, 0xff, 0xff,
		0xff, 0xff, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
	];
	InitColorPacket = InitColorPacket.concat(RGBData.splice(0, 36));
	hid.write(InitColorPacket, 65);

	var packet = [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];
	packet = packet.concat(RGBData.splice(0, 60 - 18));
	StreamPacket(1, packet);

	var packet = [0x00, 0x00];
	packet = packet.concat(RGBData.splice(0, 60 - 2));
	StreamPacket(2, packet);

	for (let packetCount = 3; packetCount < 10; packetCount++) {
		StreamPacket(packetCount, RGBData.splice(0, 60));
	}
}

function StreamPacket(packetId?: any, RGBData?: any) {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x56;
	packet[2] = 0x83;
	packet[3] = packetId;
	packet[4] = 0x00;
	packet = packet.concat(RGBData);
	hid.write(packet, 65);
	hid.read(packet, 65);
}

function SendCommits() {
	hid.write([0x00, 0x51, 0x28, 0x00, 0x00, 0xff], 65);
	hid.pause(3);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
