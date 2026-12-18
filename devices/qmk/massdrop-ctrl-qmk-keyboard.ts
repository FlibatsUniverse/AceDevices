import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'qmk/massdrop-ctrl-qmk-keyboard',
	name: 'Massdrop CTRL QMK Keyboard',
	vendor: 'qmk',
	kind: 'keyboard',
	usb: [{ vid: 0x04d8, pid: 0xeed2 }],
	grid: [19, 8],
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

const vKeys = [
	0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
	32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60,
	61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89,
	90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114,
	115, 116, 117, 118,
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
	'-',
	'+',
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
	'UnderGlow1',
	'UnderGlow2',
	'UnderGlow3',
	'UnderGlow4',
	'UnderGlow5',
	'UnderGlow6',
	'UnderGlow7',
	'UnderGlow8',
	'UnderGlow9',
	'UnderGlow10',
	'UnderGlow11',
	'UnderGlow12',
	'Underglow13',
	'UnderGlow14',
	'UnderGlow15',
	'UnderGlow16',
	'UnderGlow17',
	'UnderGlow18',
	'Underglow19',
	'Underglow20',
	'Underglow21',
	'Underglow22',
	'Underglow23',
	'Underglow24',
	'Underglow25',
	'Underglow26',
	'Underglow27',
	'Underglow28',
	'Underglow29',
	'Underglow30',
	'Underglow31',
	'Underglow32',
];

const vKeyPositions = [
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
	[15, 0],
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
	[15, 1],
	[16, 2],
	[17, 2],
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
	[15, 2],
	[16, 3],
	[17, 3],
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
	[12, 5],
	[16, 5],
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
	[18, 7],
	[16, 7],
	[14, 7],
	[12, 7],
	[11, 7],
	[10, 7],
	[9, 7],
	[7, 7],
	[6, 7],
	[5, 7],
	[4, 7],
	[2, 7],
	[0, 7],
	[0, 4],
	[0, 3],
	[0, 2],
	[0, 0],
	[2, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[14, 0],
	[16, 0],
	[18, 0],
	[18, 2],
	[18, 3],
	[18, 4],
];

let LEDCount = 0;

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	ClearReadBuffer();
	checkFirmwareType();
	versionQMK();
	versionProtocol();
	uniqueIdentifier();
	effectEnable();
	totalLEDs();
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
			effectDisable();
		}
	}
}

function checkFirmwareType() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x28;

	hid.write(packet, 32);

	const returnpacket = hid.read(packet, 32);
	const FirmwareTypeByte = returnpacket[2];

	if (!(FirmwareTypeByte === 1 || FirmwareTypeByte === 2)) {
		host.notify(
			'Unsupported Firmware: ',
			'Click Show Console, and then click on troubleshooting for your keyboard to find out more.',
			1,
			'Documentation',
		);
	}

	log('Firmware Type: ' + FirmwareTypeByte);
	hid.pause(30);
}

function ClearReadBuffer(timeout = 10) {
	let count = 0;
	const readCounts: any[] = [];

	while (hid.getLastReadSize() > 0) {
		hid.read([0x00], 32, timeout);
		count++;
		readCounts.push(hid.getLastReadSize());
	}
}

function versionQMK() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x21;

	hid.write(packet, 32);

	const returnpacket = hid.read(packet, 32);
	const QMKVersionByte1 = returnpacket[2];
	const QMKVersionByte2 = returnpacket[3];
	const QMKVersionByte3 = returnpacket[4];
	log('QMK Version: ' + QMKVersionByte1 + '.' + QMKVersionByte2 + '.' + QMKVersionByte3);
	hid.pause(30);
}

function versionProtocol() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x22;

	hid.write(packet, 32);

	const returnpacket = hid.read(packet, 32);
	const ProtocolVersionByte1 = returnpacket[2];
	const ProtocolVersionByte2 = returnpacket[3];
	const ProtocolVersionByte3 = returnpacket[4];
	log('Protocol Version: ' + ProtocolVersionByte1 + '.' + ProtocolVersionByte2 + '.' + ProtocolVersionByte3);
	hid.pause(30);
}

function uniqueIdentifier() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x23;

	hid.write(packet, 32);

	const returnpacket = hid.read(packet, 32);
	const UniqueIdentifierByte1 = returnpacket[2];
	const UniqueIdentifierByte2 = returnpacket[3];
	const UniqueIdentifierByte3 = returnpacket[4];
	log('Unique Device Identifier: ' + UniqueIdentifierByte1 + UniqueIdentifierByte2 + UniqueIdentifierByte3);
	hid.pause(30);
}

function totalLEDs() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x27;

	hid.write(packet, 32);

	const returnpacket = hid.read(packet, 33);
	LEDCount = returnpacket[2];
	log('Device Total LED Count: ' + LEDCount);
}

function effectEnable() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x25;

	hid.write(packet, 32);
	hid.pause(30);
}

function effectDisable() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x26;

	hid.write(packet, 32);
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

	return rgbdata;
}

function sendColors(overrideColor?: any) {
	const rgbdata = grabColors(overrideColor);
	const totalpackets = Math.floor(LEDCount / 9);
	const finalpacketoffset = totalpackets * 9;
	const finalpacketledstosend = LEDCount - finalpacketoffset;

	for (let index = 0; index < totalpackets; index++) {
		const packet: any[] = [];
		const offset = index * 9;
		packet[0] = 0x00;
		packet[1] = 0x24;

		packet[2] = offset;
		packet[3] = 0x09;
		packet.push(...rgbdata.splice(0, 27));
		hid.write(packet, 33);
	}

	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x24;

	packet[2] = finalpacketoffset;
	packet[3] = finalpacketledstosend;
	packet.push(...rgbdata.splice(0, finalpacketledstosend * 3));
	hid.write(packet, 33);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
