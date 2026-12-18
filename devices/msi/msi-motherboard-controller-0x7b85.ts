import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'msi/msi-motherboard-controller-0x7b85',
	name: 'MSI B450 GAMING PRO CARBON AC (162 Byte)',
	vendor: 'msi',
	kind: 'motherboard',
	usb: [{ vid: 0x1462, pid: 0x7b85 }],
	grid: [10, 1],
	conflicts: ['LedKeeper.exe', 'Dragon Center', 'DCv2.exe', 'LightKeeperService.exe', 'LightKeeperService2.exe'],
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

const ParentDeviceName = 'MSI B450';

const vLedNames = [
	'Mainboard Led 1',
	'Mainboard Led 2',
	'Mainboard Led 3',
	'Mainboard Led 4',
	'Mainboard Led 5',
	'Mainboard Led 6',
	'Mainboard Led 7',
	'Mainboard Led 8',
	'Mainboard Led 9',
	'Mainboard Led 10',
];
const vLedPositions = [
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
];
const vLedMap = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const initialPacket = [
	0x52, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00,
	0x00, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xff,
	0x00, 0x80, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff,
	0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28,
	0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00, 0x00,
	0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00,
	0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x01, 0xff,
	0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x28, 0x00, 0xff, 0x00, 0x80, 0x00, 0x01,
	0xff, 0x00, 0x00, 0x28, 0xff, 0x00, 0x00, 0x00, 0x00, 0x00,
];

const MSI_162_JRGB1_OFFSET = 0x01;
const MSI_162_RAINBOW1_OFFSET = 0x0b;

const MSI_162_MAINBOARD_1_OFFSET = 0x29;
const MSI_162_MAINBOARD_2_OFFSET = 0x33;
const MSI_162_MAINBOARD_3_OFFSET = 0x3d;
const MSI_162_MAINBOARD_4_OFFSET = 0x47;
const MSI_162_MAINBOARD_5_OFFSET = 0x51;
const MSI_162_MAINBOARD_6_OFFSET = 0x5b;
const MSI_162_MAINBOARD_7_OFFSET = 0x65;
const MSI_162_MAINBOARD_8_OFFSET = 0x6f;
const MSI_162_MAINBOARD_9_OFFSET = 0x79;
const MSI_162_MAINBOARD_10_OFFSET = 0x83;

const MSI_162_JRGB2_OFFSET = 0x97;

const Zone_RED_Offset = 1;
const Zone_GREEN_Offset = 2;
const Zone_BLUE_Offset = 3;
const Zone_RED_Offset1 = 5;
const Zone_GREEN_Offset1 = 6;
const Zone_BLUE_Offset1 = 7;

const mainboardDict = [
	MSI_162_MAINBOARD_1_OFFSET,
	MSI_162_MAINBOARD_2_OFFSET,
	MSI_162_MAINBOARD_3_OFFSET,
	MSI_162_MAINBOARD_4_OFFSET,
	MSI_162_MAINBOARD_5_OFFSET,
	MSI_162_MAINBOARD_6_OFFSET,
	MSI_162_MAINBOARD_7_OFFSET,
	MSI_162_MAINBOARD_8_OFFSET,
	MSI_162_MAINBOARD_9_OFFSET,
	MSI_162_MAINBOARD_10_OFFSET,
];
const HeaderDict = [MSI_162_JRGB1_OFFSET, MSI_162_JRGB2_OFFSET];
const ARGBHeaderDict = [MSI_162_RAINBOW1_OFFSET];
const HeaderArray = ['Bottom Fans', 'Top Fans'];
const ARGBHeaderArray = ['5v ARGB Header 1'];
export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

function CheckPacketLength() {
	let packet = [0x52];
	packet = hid.getReport(packet, 200);

	return hid.getLastReadSize();
}

function SetZoneColor(packet?: any, zone?: any, colors?: any) {
	packet[zone + Zone_RED_Offset] = colors[0];
	packet[zone + Zone_RED_Offset1] = colors[0];
	packet[zone + Zone_GREEN_Offset] = colors[1];
	packet[zone + Zone_GREEN_Offset1] = colors[1];
	packet[zone + Zone_BLUE_Offset] = colors[2];
	packet[zone + Zone_BLUE_Offset1] = colors[2];
}

export function init(): void {
	CheckPacketLength();
	CreateRGBHeaders();
	CreateARGBHeaders();
}

function CreateRGBHeaders() {
	for (let header = 0; header < 2; header++) {
		subdevices.create(HeaderArray[header]);

		subdevices.setName(HeaderArray[header], `${ParentDeviceName} - ${HeaderArray[header]}`);
		subdevices.setImage(HeaderArray[header], '');
		subdevices.setSize(HeaderArray[header], 3, 3);
	}
}

function CreateARGBHeaders() {
	for (let header = 0; header < 1; header++) {
		subdevices.create(ARGBHeaderArray[header]);

		subdevices.setName(ARGBHeaderArray[header], `${ParentDeviceName} - ${ARGBHeaderArray[header]}`);
		subdevices.setImage(ARGBHeaderArray[header], '');
		subdevices.setSize(ARGBHeaderArray[header], 3, 3);
	}
}

function SetMainboardLeds(shutdown = false) {
	for (let iIdx = 0; iIdx < vLedMap.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		SetZoneColor(configPacket, mainboardDict[iIdx], col);
	}
}

function SetRGBHeaderLeds(shutdown = false) {
	for (let iIdx = 0; iIdx < HeaderArray.length; iIdx++) {
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color(HeaderArray[iIdx], 1, 1);
		}

		SetZoneColor(configPacket, HeaderDict[iIdx], col);
	}
}

function SetARGBHeaderLeds(shutdown = false) {
	for (let iIdx = 0; iIdx < ARGBHeaderArray.length; iIdx++) {
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color(ARGBHeaderArray[iIdx], 1, 1);
		}

		SetZoneColor(configPacket, ARGBHeaderDict[iIdx], col);
	}
}
var configPacket = initialPacket.slice();
export function render(): void {
	if (CheckPacketLength() != 162) {
		log('PACKET LENGTH ERROR. ABORTING RENDERING');

		return;
	}

	SetMainboardLeds();

	SetRGBHeaderLeds();

	SetARGBHeaderLeds();

	log(configPacket);
	hid.sendReport(configPacket, 162);

	hid.pause(30);
}

export function shutdown() {}

export function match(endpoint: HidEndpoint) {
	return Number(endpoint.interface === 2) | -1;
}
