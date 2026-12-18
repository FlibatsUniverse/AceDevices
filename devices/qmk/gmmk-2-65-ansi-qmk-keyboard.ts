import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'qmk/gmmk-2-65-ansi-qmk-keyboard',
	name: 'GMMK 2 65% ANSI QMK Keyboard',
	vendor: 'qmk',
	kind: 'keyboard',
	usb: [{ vid: 0x320f, pid: 0x5045 }],
	grid: [17, 5],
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
	61, 62, 63, 64, 65, 66,

	67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86,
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
	'Delete',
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
	'Page Up',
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
	'Page Down',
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
	'End',
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'Space',
	'Right Alt',
	'Fn',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',

	'Right LED 1',
	'Right LED 2',
	'Right LED 3',
	'Right LED 4',
	'Right LED 5',
	'Right LED 6',
	'Right LED 7 ',
	'Right LED 8',
	'Right LED 9',
	'Right LED 10',
	'Left LED 1',
	'Left LED 2',
	'Left LED 3',
	'Left LED 4',
	'Left LED 5',
	'Left LED 6',
	'Left LED 7',
	'Left LED 8',
	'Left LED 9',
	'Left LED 10',
];

const vKeyPositions = [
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
	[15, 0],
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
	[14, 2],
	[15, 2],
	[1, 3],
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
	[1, 4],
	[2, 4],
	[3, 4],
	[7, 4],
	[11, 4],
	[12, 4],
	[13, 4],
	[14, 4],
	[15, 4],

	[16, 1],
	[16, 1],
	[16, 1],
	[16, 2],
	[16, 2],
	[16, 2],
	[16, 3],
	[16, 3],
	[16, 3],
	[16, 4],
	[0, 1],
	[0, 1],
	[0, 1],
	[0, 2],
	[0, 2],
	[0, 2],
	[0, 2],
	[0, 3],
	[0, 3],
	[0, 3],
];

let LEDCount = 0;
let IsViaKeyboard = false;
const MainlineQMKFirmware = 1;
const VIAFirmware = 2;
const PluginProtocolVersion = '1.0.4';

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	requestFirmwareType();
	requestQMKVersion();
	requestProtocolVersion();
	requestUniqueIdentifier();
	requestTotalLeds();
	effectEnable();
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

function commandHandler() {
	const readCounts: any[] = [];

	do {
		const returnpacket = hid.read([0x00], 32, 10);
		processCommands(returnpacket);

		readCounts.push(hid.getLastReadSize());

		if (IsViaKeyboard) {
			hid.read([0x00], 32, 10);
		}
	} while (hid.getLastReadSize() > 0);
}

function processCommands(data?: any) {
	switch (data[1]) {
		case 0x21:
			returnQMKVersion(data);
			break;
		case 0x22:
			returnProtocolVersion(data);
			break;
		case 0x23:
			returnUniqueIdentifier(data);
			break;
		case 0x24:
			sendColors();
			break;
		case 0x27:
			returnTotalLeds(data);
			break;
		case 0x28:
			returnFirmwareType(data);
			break;
	}
}

function requestQMKVersion() {
	hid.write([0x00, 0x21], 32);
	hid.pause(30);
	commandHandler();
}

function returnQMKVersion(data?: any) {
	const QMKVersionByte1 = data[2];
	const QMKVersionByte2 = data[3];
	const QMKVersionByte3 = data[4];
	log('QMK Version: ' + QMKVersionByte1 + '.' + QMKVersionByte2 + '.' + QMKVersionByte3);
	hid.pause(30);
}

function requestProtocolVersion() {
	hid.write([0x00, 0x22], 32);
	hid.pause(30);
	commandHandler();
}

function returnProtocolVersion(data?: any) {
	const ProtocolVersionByte1 = data[2];
	const ProtocolVersionByte2 = data[3];
	const ProtocolVersionByte3 = data[4];

	const DeviceProtocolVersion = ProtocolVersionByte1 + '.' + ProtocolVersionByte2 + '.' + ProtocolVersionByte3;
	log(`Protocol Version: ${DeviceProtocolVersion}`);

	if (PluginProtocolVersion !== DeviceProtocolVersion) {
		host.notify(
			'Unsupported Protocol Version: ',
			`This plugin is intended for Protocol version ${PluginProtocolVersion}. This device is version: ${DeviceProtocolVersion}`,
			1,
			'Documentation',
		);
	}

	hid.pause(30);
}

function requestUniqueIdentifier() {
	hid.write([0x00, 0x23], 32);
	hid.pause(30);
	commandHandler();
}

function returnUniqueIdentifier(data?: any) {
	const UniqueIdentifierByte1 = data[2];
	const UniqueIdentifierByte2 = data[3];
	const UniqueIdentifierByte3 = data[4];
	log('Unique Device Identifier: ' + UniqueIdentifierByte1 + UniqueIdentifierByte2 + UniqueIdentifierByte3);
	hid.pause(30);
}

function requestTotalLeds() {
	hid.write([0x00, 0x27], 32);
	hid.pause(30);
	commandHandler();
}

function returnTotalLeds(data?: any) {
	LEDCount = data[2];
	log('Device Total LED Count: ' + LEDCount);
	hid.pause(30);
}

function requestFirmwareType() {
	hid.write([0x00, 0x28], 32);
	hid.pause(30);
	commandHandler();
}

function returnFirmwareType(data?: any) {
	const FirmwareTypeByte = data[2];

	if (!(FirmwareTypeByte === MainlineQMKFirmware || FirmwareTypeByte === VIAFirmware)) {
		host.notify(
			'Unsupported Firmware: ',
			'Click Show Console, and then click on troubleshooting for your keyboard to find out more.',
			1,
			'Documentation',
		);
	}

	if (FirmwareTypeByte == VIAFirmware) {
		IsViaKeyboard = true;
	}

	log('Firmware Type: ' + FirmwareTypeByte);
	hid.pause(30);
}

function effectEnable() {
	hid.write([0x00, 0x25], 32);
	hid.pause(30);
}

function effectDisable() {
	hid.write([0x00, 0x26], 32);
	hid.pause(30);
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
	const packet = [0x00, 0x24, StartLedIdx, Math.floor(RGBData.length / 3)];

	packet.push(...RGBData);
	hid.write(packet, 33);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
