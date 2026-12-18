import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-burst-pro-air-mouse-wired',
	name: 'Roccat Burst Pro Air - Wired',
	vendor: 'roccat',
	kind: 'mouse',
	usb: [{ vid: 0x1e7d, pid: 0x2cab }],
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
			min: '50',
			max: '19000',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '50',
			type: 'number',
			min: '50',
			max: '19000',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '50',
			type: 'number',
			min: '50',
			max: '19000',
			default: '1600',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '50',
			type: 'number',
			min: '50',
			max: '19000',
			default: '2000',
		},
		{
			property: 'dpi5',
			group: 'mouse',
			label: 'DPI 5',
			step: '50',
			type: 'number',
			min: '50',
			max: '19000',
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
			property: 'debounce',
			group: 'mouse',
			label: 'Debounce (ms)',
			step: '1',
			type: 'number',
			min: '0',
			max: '10',
			default: '10',
			tooltip: 'This sets how long the mouse waits before it responds to a double click in milliseconds.',
		},
		{
			property: 'ledtimeout',
			group: '',
			label: 'LED Timeout',
			type: 'boolean',
			default: 'false',
			tooltip: 'Enable LED Timeout',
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
declare let debounce: any;
declare let ledtimeout: any;
declare let timeoutlength: any;

const vLedNames = ['Scroll Wheel', 'Left Click', 'Right Click', 'Back'];
const vLedPositions = [
	[1, 0],
	[0, 1],
	[2, 1],
	[1, 3],
];

const PollingDict = {
	'125Hz': 0x00,
	'250Hz': 0x01,
	'500Hz': 0x02,
	'1000Hz': 0x03,
};
export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	initpackets();

	if (DpiControl) {
		dpiset();
	}

	initpackets();
}

export function ondpi1Changed() {
	dpiset();
}

export function ondpi2Changed() {
	dpiset();
}

export function ondpi3Changed() {
	dpiset();
}

export function ondpi4Changed() {
	dpiset();
}

export function ondpi5Changed() {
	dpiset();
}

export function onpollingrateChanged() {
	dpiset();
}

export function onanglesnappingChanged() {
	dpiset();
}

export function ontimeoutlengthChanged() {
	dpiset();
}

export function onledtimeoutChanged() {
	dpiset();
}

export function ondebounceChanged() {
	dpiset;
}

function initpackets() {
	let packet = [0x06, 0x00, 0x35, 0x07];
	hid.sendReport(packet, 30);
	hid.pause(70);

	packet = [0x06, 0x00, 0x43, 0x07, 0x0c, 0x11, 0x0d, 0x00, 0x0a, 0x0a, 0x0a, 0x0a, 0x0a, 0x0a, 0x0a];
	hid.sendReport(packet, 30);
	hid.pause(70);

	packet = [0x06, 0x00, 0x4e, 0x06, 0x04, 0x01, 0x01, 0x01, 0xff];
	hid.sendReport(packet, 30);
	hid.pause(70);

	packet = [0x06, 0x00, 0x00, 0x04];
	hid.sendReport(packet, 30);
	hid.pause(70);

	packet = [0x06, 0x00, 0x00, 0x05];
	hid.sendReport(packet, 30);
	hid.pause(70);
}

function dpiset() {
	let packet = [0x06, 0x00, 0x00, 0x04];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x00, 0x05];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x25, 0x07, 0x02];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x46, 0x06, 0x02];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x44, 0x07];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [];
	packet[0] = 0x06;
	packet[1] = 0x00;
	packet[2] = 0x46;
	packet[3] = 0x06;
	packet[4] = 0x19;
	packet[5] = 0x80;
	packet[6] = 0x0c;
	packet[7] = 0x00;
	packet[8] = 0x00;
	packet[9] = 0x03;
	packet[10] = 0x1f;
	packet[11] = 0x04;
	packet[12] = dpi1 % 256;
	packet[13] = Math.floor(dpi1 / 256);
	packet[14] = dpi2 % 256;
	packet[15] = Math.floor(dpi2 / 256);
	packet[16] = dpi3 % 256;
	packet[17] = Math.floor(dpi3 / 256);
	packet[18] = dpi4 % 256;
	packet[19] = Math.floor(dpi4 / 256);
	packet[20] = dpi5 % 256;
	packet[21] = Math.floor(dpi5 / 256);
	packet[22] = 0xff;
	packet[23] = 0x00;
	packet[24] = 0x48;
	packet[25] = 0xff;
	packet[26] = 0x14;
	packet[27] = 0xff;
	packet[28] = 0x00;
	packet[29] = 0x48;

	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x44, 0x07];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x46, 0x06, 0x02, 0x01];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x44, 0x07];
	hid.sendReport(packet, 30);
	hid.pause(70);

	varioussettings();
}

function varioussettings() {
	let packet: any[] = [];
	packet[0] = 0x06;
	packet[1] = 0x00;
	packet[2] = 0x46;
	packet[3] = 0x06;
	packet[4] = 0x19;
	packet[5] = 0x80;
	packet[6] = 0x0c;
	packet[7] = angleSnapping ? 0x00 : 0x01;
	packet[8] = 0x00;
	packet[9] = PollingDict[pollingrate];
	packet[10] = 0x01;
	packet[11] = 0x06;
	packet[12] = 0xff;
	packet[13] = 0x00;
	packet[14] = 0x00;
	packet[15] = 0x00;
	packet[16] = 0x01;
	packet[17] = 0xff;
	packet[18] = 0xff;
	packet[19] = 0xff;
	packet[20] = 0xff;
	packet[21] = 0x02;
	packet[22] = 0xff;
	packet[23] = 0xff;
	packet[24] = 0xff;
	packet[25] = 0xff;
	packet[26] = 0x03;
	packet[27] = 0xff;
	packet[28] = 0xff;
	packet[29] = 0xff;
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x44, 0x07];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x46, 0x06, 0x02, 0x02];
	hid.sendReport(packet, 30);
	hid.pause(70);
	packet = [0x06, 0x00, 0x44, 0x07];
	hid.sendReport(packet, 30);
	hid.pause(70);

	fillerpacket();
}

function fillerpacket() {
	let packet: any[] = [];
	packet[0] = 0x06;
	packet[1] = 0x00;
	packet[2] = 0x46;
	packet[3] = 0x06;
	packet[4] = 0x0d;
	packet[5] = 0xff;
	packet[6] = 0x04;
	packet[7] = 0xff;
	packet[8] = 0xff;
	packet[9] = 0xff;
	packet[10] = 0xff;
	packet[11] = 0x01;
	packet[12] = 0x64;
	packet[13] = 0xc5;
	packet[14] = 0x0b;
	packet[15] = 0xdc;
	packet[16] = 0x7d;
	packet[17] = 0x1d;

	hid.sendReport(packet, 30);
	hid.pause(70);

	packet = [0x06, 0x00, 0x44, 0x07];
	hid.sendReport(packet, 30);
	hid.pause(70);

	debounceadjust();
}

function debounceadjust() {
	const packet: any[] = [];
	packet[0] = 0x06;
	packet[1] = 0x00;
	packet[2] = 0x43;
	packet[3] = 0x06;
	packet[4] = 0x0c;
	packet[5] = 0x11;
	packet[6] = 0x0d;
	packet[7] = 0x01;
	packet[8] = debounce;
	packet[9] = debounce;
	packet[10] = 0x0a;
	packet[11] = 0x0a;
	packet[12] = 0x0a;
	packet[13] = 0x0a;
	packet[14] = 0x0a;
	packet[15] = 0x61;
	packet[22] = 0x7e;

	hid.sendReport(packet, 30);
	hid.pause(70);
}

function sendZone(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x06;
	packet[1] = 0x00;
	packet[2] = 0x4d;
	packet[3] = 0x06;
	packet[4] = 0x0c;

	for (let iIdx = 0; iIdx < 4; iIdx++) {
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

		packet[iIdx * 3 + 5] = col[0];
		packet[iIdx * 3 + 6] = col[1];
		packet[iIdx * 3 + 7] = col[2];
	}

	hid.sendReport(packet, 30);
	hid.pause(1);
}

export function render(): void {
	sendZone();
}

export function shutdown() {
	sendZone(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2 && endpoint.usage === 0xff00;
}
