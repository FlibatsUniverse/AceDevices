import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'qmk/gmmk-pro-qmk-keyboard',
	name: 'Glorious GMMK Pro QMK Keyboard',
	vendor: 'qmk',
	kind: 'keyboard',
	usb: [{ vid: 0x320f, pid: 0x5044 }],
	grid: [19, 7],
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

const vKeysProAnsi = [
	0, 6, 12, 18, 23, 28, 34, 39, 44, 50, 56, 61, 66, 69, 1, 7, 13, 19, 24, 29, 35, 40, 45, 51, 57, 62, 78, 85, 72, 2, 8,
	14, 20, 25, 30, 36, 41, 46, 52, 58, 63, 89, 93, 75, 3, 9, 15, 21, 26, 31, 37, 42, 47, 53, 59, 64, 96, 86, 4, 10, 16,
	22, 27, 32, 38, 43, 48, 54, 60, 90, 94, 82, 5, 11, 17, 33, 49, 55, 65, 95, 97, 79, 67, 68, 70, 71, 73, 74, 76, 77, 80,
	81, 83, 84, 87, 88, 91, 92,
];
const vKeyNamesProAnsi = [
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
	'Del',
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
	'Underglow14',
	'Underglow15',
	'Underglow16',
];

const vKeyPositionsProAnsi = [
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
	[16, 1],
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
	[17, 4],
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
	[17, 5],
	[1, 6],
	[2, 6],
	[3, 6],
	[7, 6],
	[11, 6],
	[12, 6],
	[14, 6],
	[15, 6],
	[16, 6],
	[17, 6],
	[0, 0],
	[18, 0],
	[0, 1],
	[18, 1],
	[0, 2],
	[18, 2],
	[0, 3],
	[18, 3],
	[0, 4],
	[18, 4],
	[0, 5],
	[18, 5],
	[0, 6],
	[18, 6],
	[0, 6],
	[18, 6],
];

const vKeysProIso = [
	0, 6, 12, 18, 23, 28, 34, 39, 44, 50, 56, 61, 66, 70, 1, 7, 13, 19, 24, 29, 35, 40, 45, 51, 57, 62, 79, 86, 73, 2, 8,
	14, 20, 25, 30, 36, 41, 46, 52, 58, 63, 90, 97, 76, 3, 9, 15, 21, 26, 31, 37, 42, 47, 53, 59, 64, 95, 87, 4, 67, 10,
	16, 22, 27, 32, 38, 43, 48, 54, 60, 91, 94, 83, 5, 11, 17, 33, 49, 55, 65, 96, 98, 80, 68, 69, 71, 72, 74, 75, 77, 78,
	81, 82, 84, 85, 88, 89, 92, 93,
];

let vKeyNames: any[] = [];
let vKeyPositions: any[] = [];
let vKeys: any[] = [];

const vKeyNamesProIso = [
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
	'Del',
	'Tab',
	'Q',
	'W',
	'E',
	'R',
	'T',
	'Z',
	'U',
	'I',
	'O',
	'P',
	'[',
	']',
	'Enter',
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
	'#',
	'Page Down',
	'Left Shift',
	'\\',
	'Y',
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
	'Underglow14',
	'Underglow15',
	'Underglow16',
];

const vKeyPositionsProIso = [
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
	[15, 4],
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
	[13, 5],
	[14, 5],
	[15, 5],
	[1, 6],
	[2, 6],
	[3, 6],
	[7, 6],
	[11, 6],
	[12, 6],
	[12, 6],
	[13, 6],
	[14, 6],
	[15, 6],
	[0, 0],
	[18, 0],
	[0, 1],
	[18, 1],
	[0, 2],
	[18, 2],
	[0, 3],
	[18, 3],
	[0, 4],
	[18, 4],
	[0, 5],
	[18, 5],
	[0, 6],
	[18, 6],
	[0, 6],
	[18, 6],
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
	if (hid.write([0x00, 0x23], 32) === -1) {
		host.notify(
			'GMMK Pro Unsupported Firmware: ',
			`This device is not running compatible firmware. Click the Open Troubleshooting Docs button to learn more.`,
			1,
			'Documentation',
		);
	}

	hid.pause(30);
	commandHandler();
}

function returnUniqueIdentifier(data?: any) {
	const UniqueIdentifierByte1 = data[2];
	const UniqueIdentifierByte2 = data[3];
	const UniqueIdentifierByte3 = data[4];

	if (UniqueIdentifierByte3 === 6) {
		leds.setControllable(vKeyNamesProIso, vKeyPositionsProIso);
		vKeys = vKeysProIso;
		vKeyNames = vKeyNamesProIso;
		vKeyPositions = vKeyPositionsProIso;
	} else {
		leds.setControllable(vKeyNamesProAnsi, vKeyPositionsProAnsi);
		vKeys = vKeysProAnsi;
		vKeyNames = vKeyNamesProAnsi;
		vKeyPositions = vKeyPositionsProAnsi;
	}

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

	if (FirmwareTypeByte === VIAFirmware) {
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
