import { sendReportHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'glorious/glorious-model-o-wireless',
	name: 'Glorious Model O Wireless',
	vendor: 'glorious',
	kind: 'mouse',
	usb: [
		{ vid: 0x258a, pid: 0x2022 },
		{ vid: 0x258a, pid: 0x2024 },
	],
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
			values: ['Grid', 'Forced'],
			default: 'Grid',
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
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI 1',
			step: '50',
			type: 'number',
			min: '400',
			max: '12000',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '50',
			type: 'number',
			min: '400',
			max: '12000',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '50',
			type: 'number',
			min: '400',
			max: '12000',
			default: '1500',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '50',
			type: 'number',
			min: '400',
			max: '12000',
			default: '2000',
		},
		{
			property: 'mousePolling',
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
declare let SettingControl: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;
declare let mousePolling: any;

const pollingDict = {
	'125Hz': 8,
	'250Hz': 4,
	'500Hz': 2,
	'1000Hz': 1,
};

const vLedNames = ['Sides', 'Logo'];

const vLedPositions = [
	[1, 1],
	[1, 1],
];

export function init(): void {
	if (SettingControl) {
		setDpi();
	}
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendReportHex('00 00 00 02 05 02 00 01 FF 01 00 09', 65);
		sendReportHex('00 00 00 02 02 02 02 01 FF', 65);
		sendReportHex('00 00 00 02 02 02 02 00 FF', 65);
	}
}
export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}

export function render(): void {
	sendColors();

	if (
		(savedDpi1 != dpi1 ||
			savedDpi2 != dpi2 ||
			savedDpi3 != dpi3 ||
			savedDpi4 != dpi4 ||
			savedPollingRate != pollingDict[mousePolling]) &&
		SettingControl
	) {
		setDpi();
	}
}
let savedPollingRate;
let savedDpi1;
let savedDpi2;
let savedDpi3;
let savedDpi4;

function setDpi() {
	savedDpi1 = dpi1;
	savedDpi2 = dpi2;
	savedDpi3 = dpi3;
	savedDpi4 = dpi4;
	savedPollingRate = pollingDict[mousePolling];

	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x00;
	packet[3] = 0x02;
	packet[4] = 0x12;
	packet[5] = 0x01;
	packet[6] = 0x01;
	packet[7] = 0x01;
	packet[8] = 0x04;

	packet[9] = Math.floor(savedDpi1 / 256);
	packet[10] = savedDpi1 % 256;
	packet[11] = Math.floor(savedDpi1 / 256);
	packet[12] = savedDpi1 % 256;

	packet[13] = Math.floor(savedDpi2 / 256);
	packet[14] = savedDpi2 % 256;
	packet[15] = Math.floor(savedDpi2 / 256);
	packet[16] = savedDpi2 % 256;

	packet[17] = Math.floor(savedDpi3 / 256);
	packet[18] = savedDpi3 % 256;
	packet[19] = Math.floor(savedDpi3 / 256);
	packet[20] = savedDpi3 % 256;

	packet[21] = Math.floor(savedDpi4 / 256);
	packet[22] = savedDpi4 % 256;
	packet[23] = Math.floor(savedDpi4 / 256);
	packet[24] = savedDpi4 % 256;

	hid.sendReport(packet, 65);

	sendReportHex(`00 00 00 02 01 01 00 ${pollingDict[mousePolling].toString(16)}`, 65);
	hid.pause(30);
}

function sendColors(overrideColor?: any) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x00;
	packet[3] = 0x02;
	packet[4] = 0x08;
	packet[5] = 0x02;
	packet[6] = 0x00;
	packet[7] = 0x01;
	packet[8] = 0xff;
	packet[9] = 0x04;
	packet[10] = 0x00;
	packet[11] = 0x09;

	for (let iIdx = 0; iIdx < 1; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var mxPxColor;

		if (overrideColor) {
			mxPxColor = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		packet[12 + iIdx * 4] = mxPxColor[0];
		packet[13 + iIdx * 4] = mxPxColor[1];
		packet[14 + iIdx * 4] = mxPxColor[2];
	}

	hid.sendReport(packet, 65);
}
