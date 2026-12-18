import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'coolermaster/coolermaster-mm711-mouse',
	name: 'Cooler Master MM711 Gaming Mouse',
	vendor: 'coolermaster',
	kind: 'mousepad',
	usb: [{ vid: 0x2516, pid: 0x0101 }],
	grid: [3, 3],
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
		{
			property: 'SettingControl',
			group: 'mouse',
			label: 'Enable Setting Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'mousePolling',
			group: 'mouse',
			label: 'Polling Rate',
			type: 'combobox',
			values: ['125Hz', '250Hz', '500Hz', '1000Hz'],
			default: '500Hz',
		},
		{
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI 1',
			step: '100',
			type: 'number',
			min: '400',
			max: '32000',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '100',
			type: 'number',
			min: '400',
			max: '32000',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '100',
			type: 'number',
			min: '400',
			max: '32000',
			default: '1500',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '100',
			type: 'number',
			min: '400',
			max: '32000',
			default: '2000',
		},
		{
			property: 'dpi5',
			group: 'mouse',
			label: 'DPI 5',
			step: '100',
			type: 'number',
			min: '400',
			max: '32000',
			default: '3200',
		},
		{
			property: 'dpi6',
			group: 'mouse',
			label: 'DPI 6',
			step: '100',
			type: 'number',
			min: '400',
			max: '32000',
			default: '4800',
		},
		{
			property: 'dpi7',
			group: 'mouse',
			label: 'DPI 7',
			step: '100',
			type: 'number',
			min: '400',
			max: '32000',
			default: '4800',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let SettingControl: any;
declare let mousePolling: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;
declare let dpi5: any;
declare let dpi6: any;
declare let dpi7: any;

let savedPollingRate;
let savedDpi1;
let savedDpi2;
let savedDpi3;
let savedDpi4;
let savedDpi5;
let savedDpi6;
let savedDpi7;

const pollingDict = {
	'125Hz': 8,
	'250Hz': 4,
	'500Hz': 2,
	'1000Hz': 1,
};
const vLedNames = ['Scroll Wheel', 'Logo Area'];
const vLedPositions = [
	[1, 0],
	[1, 2],
];

const vKeymap = [0, 1];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	if (SettingControl) {
		sendDpi();
	}
}

export function render(): void {
	SendColors();

	if (
		(savedDpi1 != dpi1 ||
			savedDpi2 != dpi2 ||
			savedDpi3 != dpi3 ||
			savedDpi4 != dpi4 ||
			savedDpi5 != dpi5 ||
			savedDpi6 != dpi6 ||
			savedDpi7 != dpi7 ||
			savedPollingRate != pollingDict[mousePolling]) &&
		SettingControl
	) {
		sendDpi();
	}
}

export function shutdown() {
	SendColors(true);
}

function sendDpi() {
	savedDpi1 = dpi1;
	savedDpi2 = dpi2;
	savedDpi3 = dpi3;
	savedDpi4 = dpi4;
	savedDpi5 = dpi5;
	savedDpi6 = dpi6;
	savedDpi7 = dpi7;
	savedPollingRate = pollingDict[mousePolling];

	hid.write([0x00, 0x51, 0x9b, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06], 65);
	hid.write(
		[
			0x00, 0x51, 0x9c, 0x00, 0x00, 0xe7, 0xcc, 0x00, 0x00, 0x00, 0xff, 0xf0, 0x00, 0xff, 0x00, 0xff, 0x00, 0x00, 0xe0,
			0xff, 0xff, 0x75, 0x00, 0xff,
		],
		65,
	);

	const DpiPacket = [
		0x00, 0x51, 0x40, 0x00, 0x00, 0x07, 0x11, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01,
		0x01, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x11, 0x00, 0x00, 0x02, 0x0a, 0x10,
	];

	DpiPacket[7] = dpi1;
	DpiPacket[8] = dpi2;
	DpiPacket[9] = dpi3;
	DpiPacket[10] = dpi4;
	DpiPacket[11] = dpi5;
	DpiPacket[12] = dpi6;
	DpiPacket[13] = dpi7;

	DpiPacket[14] = dpi1;
	DpiPacket[15] = dpi2;
	DpiPacket[16] = dpi3;
	DpiPacket[17] = dpi4;
	DpiPacket[18] = dpi5;
	DpiPacket[19] = dpi6;
	DpiPacket[20] = dpi7;

	hid.write(DpiPacket, 65);
	hid.write([0x00, 0x51, 0xf0, 0x00, 0x00, pollingDict[mousePolling]], 65);
	hid.write([0x00, 0x51, 0x10], 65);
	hid.write(
		[0x00, 0x51, 0x10, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x05, 0x00, 0x00, 0x00, 0x01],
		65,
	);
}

function SendColors(shutdown = false) {
	const RGBData: any[] = [];

	for (let iIdx = 0; iIdx < vKeymap.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var mxPxColor;

		if (shutdown) {
			mxPxColor = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		RGBData[vKeymap[iIdx] * 3] = mxPxColor[0];
		RGBData[vKeymap[iIdx] * 3 + 1] = mxPxColor[1];
		RGBData[vKeymap[iIdx] * 3 + 2] = mxPxColor[2];
	}

	hid.write([0x00, 0x41, 0x80], 65);

	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x51;
	packet[2] = 0xa8;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet = packet.concat(RGBData.splice(0, 6));

	hid.write(packet, 65);
	hid.write([0x00, 0x51, 0x28, 0x00, 0x00, 0xb0], 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
