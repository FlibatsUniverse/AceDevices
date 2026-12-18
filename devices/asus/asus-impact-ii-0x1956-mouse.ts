import { writeHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-impact-ii-0x1956-mouse',
	name: 'ROG STRIX IMPACT II ELECTRO PUNK',
	vendor: 'asus',
	kind: 'mouse',
	usb: [{ vid: 0x0b05, pid: 0x1956 }],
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
			property: 'angleSnapping',
			group: 'mouse',
			label: 'angle snapping',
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
			property: 'mouseResponse',
			group: 'mouse',
			label: 'button response',
			type: 'combobox',
			values: ['12ms', '16ms', '20ms', '24ms', '28ms', '32ms'],
			default: '16ms',
		},
		{
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI 1',
			step: '100',
			type: 'number',
			min: '100',
			max: '16000',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '100',
			type: 'number',
			min: '100',
			max: '16000',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '100',
			type: 'number',
			min: '100',
			max: '16000',
			default: '1500',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '100',
			type: 'number',
			min: '100',
			max: '16000',
			default: '2000',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let SettingControl: any;
declare let angleSnapping: any;
declare let mousePolling: any;
declare let mouseResponse: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;

let savedDpi1;
let savedDpi2;
let savedDpi3;
let savedDpi4;
let savedAngleSnapping;
let savedPollingRate;
let savedMouseResponse;
const pollingDict = {
	'125Hz': 0,
	'250Hz': 1,
	'500Hz': 2,
	'1000Hz': 3,
};
const responseDict = {
	'12ms': 2,
	'16ms': 3,
	'20ms': 4,
	'24ms': 5,
	'28ms': 6,
	'32ms': 7,
};

const vKeyNames = ['Scroll Wheel', 'Logo', 'Underglow'];

const vKeyPositions = [
	[1, 1],
	[1, 2],
	[1, 0],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}
export function init(): void {
	if (SettingControl) {
		sendMouseSettings();
	}
}

export function render(): void {
	sendColors(0);
	sendColors(1);
	sendColors(2);

	if (
		(savedDpi1 != dpi1 ||
			savedDpi2 != dpi2 ||
			savedDpi3 != dpi3 ||
			savedDpi4 != dpi4 ||
			savedAngleSnapping != angleSnapping ||
			savedPollingRate != pollingDict[mousePolling] ||
			savedMouseResponse != responseDict[mouseResponse]) &&
		SettingControl
	) {
		sendMouseSettings();
	}
}

export function shutdown() {}

function sendColors(zone?: any, shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x51;
	packet[2] = 0x28;
	packet[3] = zone;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x04;

	const iPxX = vKeyPositions[zone][0];
	const iPxY = vKeyPositions[zone][1];
	let col;

	if (shutdown) {
		col = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		col = hexToRgb(forcedColor);
	} else {
		col = leds.color(iPxX, iPxY);
	}

	packet[7] = col[0];
	packet[8] = col[1];
	packet[9] = col[2];

	hid.write(packet, 65);
}

function sendMouseSettings() {
	savedDpi1 = dpi1;
	savedDpi2 = dpi2;
	savedDpi3 = dpi3;
	savedDpi4 = dpi4;
	savedAngleSnapping = angleSnapping;
	savedPollingRate = pollingDict[mousePolling];
	savedMouseResponse = responseDict[mouseResponse];

	writeHex(`00 51 31 06 00 ${savedAngleSnapping ? '01' : '00'}`, 65);
	writeHex(`00 51 31 04 00 ${savedPollingRate.toString(16)}`, 65);
	writeHex(`00 51 31 05 00 ${savedMouseResponse.toString(16)}`, 65);
	writeHex(`00 51 31 00 00 ${(savedDpi1 / 100 + 1).toString(16)}`, 65);
	writeHex(`00 51 31 01 00 ${(savedDpi2 / 100 + 1).toString(16)}`, 65);
	writeHex(`00 51 31 02 00 ${(savedDpi3 / 100 + 1).toString(16)}`, 65);
	writeHex(`00 51 31 03 00 ${(savedDpi4 / 100 + 1).toString(16)}`, 65);
	writeHex(`00 50 03 03`, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
