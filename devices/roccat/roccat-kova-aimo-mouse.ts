import { hexToRgb } from '../../lib/color';
import { sendReportHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'roccat/roccat-kova-aimo-mouse',
	name: 'Roccat Kova Aimo',
	vendor: 'roccat',
	kind: 'mouse',
	usb: [{ vid: 0x1e7d, pid: 0x2cf1 }],
	grid: [3, 4],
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
			property: 'DpiControl',
			group: 'mouse',
			label: 'Enable Dpi Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI 1',
			step: '50',
			type: 'number',
			min: '250',
			max: '7000',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '50',
			type: 'number',
			min: '250',
			max: '7000',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '50',
			type: 'number',
			min: '250',
			max: '7000',
			default: '1600',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '50',
			type: 'number',
			min: '250',
			max: '7000',
			default: '2000',
		},
		{
			property: 'dpi5',
			group: 'mouse',
			label: 'DPI 5',
			step: '50',
			type: 'number',
			min: '250',
			max: '7000',
			default: '3200',
		},
		{
			property: 'pollingrate',
			group: 'mouse',
			label: 'Polling Rate',
			type: 'combobox',
			values: ['125Hz', '250Hz', '500Hz', '1000Hz'],
			default: '500Hz',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;
declare let dpi5: any;
declare let pollingrate: any;

const vKeys = [1, 0];
const vLedNames = ['Scroll Wheel', 'Back'];
const vLedPositions = [
	[1, 0],
	[1, 3],
];
export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	sendReportHex('0E 06 01 01 00 FF', 6);

	if (DpiControl) {
		setDpi();
	}
}

export function ondpi1Changed() {
	setDpi();
}

export function ondpi2Changed() {
	setDpi();
}

export function ondpi3Changed() {
	setDpi();
}

export function ondpi4Changed() {
	setDpi();
}

export function ondpi5Changed() {
	setDpi();
}

export function onPollingRateChanged() {
	setDpi();
}

const PollingDict = {
	'125Hz': 0x00,
	'250Hz': 0x01,
	'500Hz': 0x02,
	'1000Hz': 0x03,
};

function setDpi() {
	const packet: any[] = [];
	packet[0] = 0x06;
	packet[1] = 0x3f;
	packet[3] = 0x06;
	packet[4] = 0x06;
	packet[5] = 0x1f;
	packet[6] = 0x1f;
	packet[7] = (dpi1 / 50) % 256;
	packet[8] = (dpi2 / 50) % 256;
	packet[9] = (dpi3 / 50) % 256;
	packet[10] = (dpi4 / 50) % 256;
	packet[11] = (dpi5 / 50) % 256;
	packet[12] = 0x00;
	packet[13] = PollingDict[pollingrate];
	packet[14] = 0x00;
	packet[15] = 0x8c;
	packet[16] = 0x00;

	packet[17] = 0x10;
	packet[18] = 0x00;
	packet[19] = 0x32;
	packet[20] = 0x00;
	packet[21] = 0x50;
	packet[22] = 0x00;
	packet[23] = 0x64;
	packet[24] = 0x00;
	packet[25] = 0x8c;
	packet[26] = 0x00;
	packet[29] = 0x03;
	packet[30] = 0x09;
	packet[31] = 0x06;
	packet[32] = 0xff;
	packet[33] = 0x0f;
	packet[35] = 0xe1;
	packet[36] = 0x06;

	hid.sendReport(packet, 37);
	sendReportHex('0E 06 01 01 00 FF', 6);
}

function sendZone(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x0a;
	packet[1] = 0x08;

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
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

		packet[vKeys[iIdx] * 3 + 2] = col[0];
		packet[vKeys[iIdx] * 3 + 3] = col[1];
		packet[vKeys[iIdx] * 3 + 4] = col[2];
	}

	hid.sendReport(packet, 8);
	hid.pause(1);
}

export function render(): void {
	sendZone();
}

export function shutdown() {
	sendZone(true);
	sendReportHex('0E 06 00 00 00 FF', 6);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage === 0x0000;
}
