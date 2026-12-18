import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'qmk/feker-ik75',
	name: 'Feker IK75 (QMK/VIA)',
	vendor: 'qmk',
	kind: 'keyboard',
	usb: [{ vid: 0xf2e7, pid: 0x1226 }],
	grid: [18, 9],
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
	95, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 96, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90,
	91, 92, 100, 101, 99, 78, 97, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 102, 110, 98, 16, 17, 18, 19, 20, 21, 22,
	23, 24, 25, 26, 27, 28, 29, 105, 109, 111, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 103, 108, 112, 48, 49,
	50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 45, 106, 107, 93, 94, 14, 15, 47, 31, 30, 60, 61, 62, 113, 114, 115, 116, 117,
	118, 119, 120, 121, 122, 123, 124, 125, 126,
];
const vKeyNames = [
	'UG1',
	'UG2',
	'UG3',
	'UG4',
	'UG5',
	'UG6',
	'UG7',
	'UG8',
	'UG9',
	'UG10',
	'UG11',
	'UG12',
	'UG13',
	'UG14',
	'UG15',
	'UG16',
	'UG17',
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
	'Delete',
	'Knob1',
	'Knob 2',
	'Knob3',
	'UG18',
	'UG19',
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
	'Home',
	'UG20',
	'UG21',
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
	'PgUp',
	'UG22',
	'UG23',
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
	'PgDn',
	'UG24',
	'UG25',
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
	'UG26',
	'L Ctrl',
	'Win',
	'L Alt',
	'Space',
	'R Alt',
	'Menu',
	'R Ctrl',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',
	'UG27',
	'UG28',
	'UG29',
	'UG30',
	'UG31',
	'UG32',
	'UG33',
	'UG34',
	'UG35',
	'UG36',
	'UG37',
	'UG38',
	'UG39',
	'UG40',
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
	[14, 1],
	[15, 1],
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
	[16, 2],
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
	[15, 3],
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
	[14, 4],
	[15, 4],
	[16, 4],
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
	[13, 5],
	[14, 5],
	[15, 5],
	[17, 5],
	[1, 6],
	[2, 6],
	[3, 6],
	[4, 6],
	[5, 6],
	[6, 6],
	[7, 6],
	[8, 6],
	[9, 6],
	[10, 6],
	[11, 6],
	[12, 6],
	[13, 6],
	[14, 6],
	[15, 6],
	[17, 6],
	[2, 7],
	[3, 7],
	[4, 7],
	[7, 7],
	[10, 7],
	[11, 7],
	[12, 7],
	[13, 7],
	[14, 7],
	[15, 7],
	[1, 8],
	[2, 8],
	[3, 8],
	[4, 8],
	[5, 8],
	[6, 8],
	[8, 8],
	[9, 8],
	[10, 8],
	[11, 8],
	[12, 8],
	[14, 8],
	[15, 8],
	[17, 8],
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

	if (!(UniqueIdentifierByte1 === 0 && UniqueIdentifierByte2 === 0 && UniqueIdentifierByte3 === 0)) {
		log('Unique Device Identifier: ' + UniqueIdentifierByte1 + UniqueIdentifierByte2 + UniqueIdentifierByte3);
	}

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

	if (FirmwareTypeByte === MainlineQMKFirmware) {
		IsViaKeyboard = false;
		log('Firmware Type: Mainline');
	}

	if (FirmwareTypeByte === VIAFirmware) {
		IsViaKeyboard = true;
		log('Firmware Type: VIA');
	}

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
