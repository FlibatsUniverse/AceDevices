import { hexToRgb } from '../../lib/color';
import { sendReportHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'roccat/roccat-burst-core-mouse',
	name: 'Roccat Burst Core',
	vendor: 'roccat',
	kind: 'mouse',
	usb: [{ vid: 0x1e7d, pid: 0x2de6 }],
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
			max: '8500',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '50',
			type: 'number',
			min: '200',
			max: '8500',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '50',
			type: 'number',
			min: '200',
			max: '8500',
			default: '1600',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '50',
			type: 'number',
			min: '200',
			max: '8500',
			default: '2000',
		},
		{
			property: 'dpi5',
			group: 'mouse',
			label: 'DPI 5',
			step: '50',
			type: 'number',
			min: '200',
			max: '8500',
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
		{
			property: 'angleSnapping',
			group: 'mouse',
			label: 'Angle Snapping',
			type: 'boolean',
			default: 'false',
			tooltip: 'This toggles smoothing of the cursor. Increases smoothness of mouse movement, but decreases accuracy.',
		},
		{
			property: 'timeout',
			group: '',
			label: 'Led Timeout',
			type: 'boolean',
			default: 'true',
			tooltip: 'This toggles whether the leds will shut off after the Led Timeout Length',
		},
		{
			property: 'timeoutlength',
			group: '',
			label: 'Led Timeout Length (Minutes)',
			step: '1',
			type: 'number',
			min: '0',
			max: '30',
			default: '15',
			tooltip: 'This sets the amount of time in minutes that the mouse is idle before the leds turn off',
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
declare let angleSnapping: any;
declare let timeout: any;
declare let timeoutlength: any;

const vKeys = [0];
const vLedNames = ['Scroll Wheel'];
const vLedPositions = [[1, 0]];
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

const SettingReport = [
	0x06, 0x3f, 0x00, 0x06, 0x06, 0x1f, 0x04, 0x0a, 0x00, 0x10, 0x00, 0x18, 0x00, 0x20, 0x00, 0x40, 0x01, 0x0a, 0x00,
	0x10, 0x00, 0x18, 0x00, 0x20, 0x00, 0x40, 0x01, 0x00, 0x00, 0x03, 0x01, 0x06, 0xff, 0x0f, 0x00, 0x00, 0x14, 0xff,
	0xff, 0x00, 0x00, 0x14, 0xff, 0xe6, 0x8c, 0x00, 0x14, 0xff, 0x00, 0x48, 0xff, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
	0x00, 0x00, 0x00, 0x00, 0x2b, 0x0a,
];

const PollingDict = {
	'125Hz': 0x00,
	'250Hz': 0x01,
	'500Hz': 0x02,
	'1000Hz': 0x03,
};

function setDpi() {
	SettingReport[7] = (dpi1 / 50) % 256;
	SettingReport[8] = 0x00;
	SettingReport[9] = (dpi2 / 50) % 256;
	SettingReport[10] = 0x00;
	SettingReport[11] = (dpi3 / 50) % 256;
	SettingReport[12] = 0x00;
	SettingReport[13] = (dpi4 / 50) % 256;
	SettingReport[14] = 0x00;
	SettingReport[15] = (dpi5 / 50) % 256;
	SettingReport[16] = 0x00;

	SettingReport[17] = (dpi1 / 50) % 256;
	SettingReport[18] = 0x00;
	SettingReport[19] = (dpi2 / 50) % 256;
	SettingReport[20] = 0x00;
	SettingReport[21] = (dpi3 / 50) % 256;
	SettingReport[22] = 0x00;
	SettingReport[23] = (dpi4 / 50) % 256;
	SettingReport[24] = 0x00;
	SettingReport[25] = (dpi5 / 50) % 256;
	SettingReport[26] = 0x00;
	SettingReport[27] = angleSnapping;
	SettingReport[29] = PollingDict[pollingrate];
	SettingReport[33] = timeoutlength;
	SettingReport[34] = timeout ? 0x00 : 0xff;
	hid.sendReport(SettingReport, 63);
	sendReportHex('0E 06 01 00 00 FF', 6);
	sendReportHex('0E 06 01 01 00 FF', 6);
}

function sendZone(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x0d;
	packet[1] = 0x0b;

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

	hid.sendReport(packet, 11);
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
	return endpoint.interface === 3;
}
