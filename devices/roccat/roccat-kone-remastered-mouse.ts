import { hexToRgb } from '../../lib/color';
import { sendReportHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'roccat/roccat-kone-remastered-mouse',
	name: 'Roccat Kone Remastered',
	vendor: 'roccat',
	kind: 'mouse',
	usb: [{ vid: 0x1e7d, pid: 0x2e2c }],
	grid: [7, 7],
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
			min: '200',
			max: '16000',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
			default: '1600',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
			default: '2000',
		},
		{
			property: 'dpi5',
			group: 'mouse',
			label: 'DPI 5',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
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

let savedDpi1;
let savedDpi2;
let savedDpi3;
let savedDpi4;
let savedDpi5;
let savedPollingRate;

const vKeys = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const vLedNames = [
	'Scroll Wheel',
	'Left Led 1',
	'Left Led 2',
	'Left Led 3',
	'Left Led 4',
	'Right Led 1',
	'Right Led 2',
	'Right Led 3',
	'Right Led 4',
	'Left Led 5',
	'Right Led 5',
];
const vLedPositions = [
	[3, 0],
	[1, 1],
	[2, 2],
	[1, 3],
	[2, 4],
	[5, 1],
	[4, 2],
	[5, 3],
	[4, 4],
	[0, 2],
	[6, 2],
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
const SettingReport = [
	0x06, 0x7e, 0x00, 0x06, 0x1f, 0x00, 0x9e, 0x00, 0x5c, 0x00, 0x39, 0x00, 0x52, 0x00, 0x5e, 0x00, 0x9e, 0x00, 0x5c,
	0x00, 0x39, 0x00, 0x52, 0x00, 0x5e, 0x00, 0x03, 0x00, 0x00, 0x08, 0xff, 0x07, 0x00, 0x09, 0x06, 0xff, 0x1d, 0x13,
	0xff, 0x00, 0xff, 0x59, 0xff, 0x00, 0x00, 0xff, 0xfd, 0xfd, 0x00, 0x00, 0xff, 0xf4, 0x64, 0x00, 0x00, 0xff, 0xf4,
	0x00, 0x00, 0x00, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00, 0xff, 0xff, 0x00, 0x00, 0x00, 0xff, 0xff, 0x50, 0x00, 0x00,
	0xff, 0xff, 0x50, 0x00, 0x00, 0xff, 0xe6, 0x8c, 0x00, 0x00, 0xff, 0xff, 0x00, 0x00, 0x00, 0xff, 0xff, 0x50, 0x00,
	0x00, 0xff, 0xff, 0x50, 0x00, 0x00, 0xff, 0xe6, 0x8c, 0x00, 0x00, 0xff, 0xe6, 0x8c, 0x00, 0x00, 0xff, 0xe6, 0x8c,
	0x00, 0x00, 0x80, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xd1, 0x2b,
];
const PollingDict = {
	'125Hz': 0xb6,
	'250Hz': 0xb7,
	'500Hz': 0xb8,
	'1000Hz': 0xb9,
};

function setDpi() {
	savedDpi1 = dpi1;
	savedDpi2 = dpi2;
	savedDpi3 = dpi3;
	savedDpi4 = dpi4;
	savedDpi5 = dpi5;
	savedPollingRate = PollingDict[pollingrate];

	SettingReport[6] = (dpi1 / 50) % 256;
	SettingReport[7] = Math.floor(dpi1 / 50 / 256);
	SettingReport[8] = (dpi2 / 50) % 256;
	SettingReport[9] = Math.floor(dpi2 / 50 / 256);
	SettingReport[10] = (dpi3 / 50) % 256;
	SettingReport[11] = Math.floor(dpi3 / 50 / 256);
	SettingReport[12] = (dpi4 / 50) % 256;
	SettingReport[13] = Math.floor(dpi4 / 50 / 256);
	SettingReport[14] = (dpi5 / 50) % 256;
	SettingReport[15] = Math.floor(dpi5 / 50 / 256);

	SettingReport[16] = (dpi1 / 50) % 256;
	SettingReport[17] = Math.floor(dpi1 / 50 / 256);
	SettingReport[18] = (dpi2 / 50) % 256;
	SettingReport[19] = Math.floor(dpi2 / 50 / 256);
	SettingReport[20] = (dpi3 / 50) % 256;
	SettingReport[21] = Math.floor(dpi3 / 50 / 256);
	SettingReport[22] = (dpi4 / 50) % 256;
	SettingReport[23] = Math.floor(dpi4 / 50 / 256);
	SettingReport[24] = (dpi5 / 50) % 256;
	SettingReport[25] = Math.floor(dpi5 / 50 / 256);

	SettingReport[124] = savedPollingRate;

	hid.sendReport(SettingReport, 126);
	sendReportHex('0E 06 01 01 00 FF', 6);
}

function sendZone(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x0d;
	packet[1] = 0x2e;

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

		packet[vKeys[iIdx] * 4 + 2] = col[0];
		packet[vKeys[iIdx] * 4 + 3] = col[1];
		packet[vKeys[iIdx] * 4 + 4] = col[2];
		packet[vKeys[iIdx] * 4 + 5] = 0x00;
	}

	hid.sendReport(packet, 46);
	hid.pause(1);
}

export function render(): void {
	sendZone();

	if (
		(savedDpi1 != dpi1 ||
			savedDpi2 != dpi2 ||
			savedDpi3 != dpi3 ||
			savedDpi4 != dpi4 ||
			savedDpi5 != dpi5 ||
			savedPollingRate != PollingDict[pollingrate]) &&
		DpiControl
	) {
		setDpi();
	}
}

export function shutdown() {
	sendZone(true);
	sendReportHex('0E 06 00 00 00 FF', 6);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage_page === 0x000b;
}
