import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-mamba-te-mouse',
	name: 'Razer Mamba TE',
	vendor: 'razer',
	kind: 'mouse',
	usb: [{ vid: 0x1532, pid: 0x0046 }],
	grid: [5, 7],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			group: 'lighting',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '009bde',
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
			default: '009bde',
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
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
			default: '1500',
		},
		{
			property: 'mousePolling',
			group: 'mouse',
			label: 'Mouse Polling Rate',
			type: 'combobox',
			values: ['125', '500', '1000'],
			default: '1000',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;
declare let mousePolling: any;

let savedDpi1;
let SavedmousePolling;
const MousePollingDict = {
	125: 8,
	500: 2,
	1000: 1,
};

let vLedNames = [
	'Left Side Bar 1',
	'Right Side Bar 1',
	'Left Side Bar 2',
	'ScrollWheel',
	'Right Side Bar 2',
	'Left Side Bar 3',
	'Right Side Bar 3',
	'Left Side Bar 4',
	'Right Side Bar 4',
	'Left Side Bar 5',
	'Right Side Bar 5',
	'Left Side Bar 6',
	'Logo',
	'Right Side Bar 6',
	'Left Side Bar 7',
	'Right Side Bar 7',
];
let vLedMap = [0, 7, 1, 15, 8, 2, 9, 3, 10, 4, 11, 5, 14, 12, 6, 13];

let vLedPositions = [
	[0, 0],
	[4, 0],
	[0, 1],
	[2, 0],
	[4, 1],
	[0, 2],
	[4, 2],
	[0, 3],
	[4, 3],
	[0, 4],
	[4, 4],
	[0, 5],
	[2, 5],
	[4, 5],
	[0, 6],
	[4, 6],
];

export function ledNames() {
	let MappedPositions: any[] = [];

	for (let i = 0; i < vLedNames.length; i++) {
		MappedPositions[vLedMap[i]] = vLedNames[i];
	}

	return MappedPositions;
}

export function ledPositions() {
	let MappedPositions: any[] = [];

	for (let i = 0; i < vLedPositions.length; i++) {
		MappedPositions[vLedMap[i]] = vLedPositions[i];
	}

	return MappedPositions;
}

const STARTUP = 0;
const HARDWARE = 1;

function ChangeControlMode(Mode?: any) {
	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x02;
	packet[7] = 0x00;
	packet[8] = 0x84;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);

	if (Mode == STARTUP) {
		var packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0x00;
		packet[2] = 0x1f;
		packet[3] = 0x00;
		packet[4] = 0x00;
		packet[5] = 0x00;
		packet[6] = 0x02;
		packet[7] = 0x03;
		packet[8] = 0x0a;
		packet[9] = 0x05;
	} else {
		var packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0x00;
		packet[2] = 0x1f;
		packet[3] = 0x00;
		packet[4] = 0x00;
		packet[5] = 0x00;
		packet[6] = 0x02;
		packet[7] = 0x03;
		packet[8] = 0x0a;
		packet[9] = 0x01;
		packet[10] = 0x02;
	}

	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
}

function Apply() {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x02;
	packet[7] = 0x03;
	packet[8] = 0x0a;
	packet[9] = 0x05;

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
	hid.pause(1);
}

export function init(): void {
	ChangeControlMode(STARTUP);

	if (DpiControl) {
		setDPIRazer(dpi1);
	}

	setPollingRazer(mousePolling);
}

function setPollingRazer(mousePolling?: any) {
	SavedmousePolling = mousePolling;

	let packet: any[] = [];
	packet[2] = 0xf1;
	packet[6] = 0x01;
	packet[8] = 0x05;
	packet[9] = MousePollingDict[mousePolling];
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
}

function setDPIRazer(dpi?: any) {
	savedDpi1 = dpi;

	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x07;
	packet[7] = 0x04;
	packet[8] = 0x05;
	packet[9] = 0x01;
	packet[10] = Math.floor(dpi / 256);
	packet[11] = dpi % 256;
	packet[12] = Math.floor(dpi / 256);
	packet[13] = dpi % 256;
	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

function SendPacket(shutdown = false) {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x32;
	packet[7] = 0x03;
	packet[8] = 0x0c;
	packet[10] = 0x0f;

	for (let iIdx = 0; iIdx < vLedMap.length; iIdx++) {
		let iPxX = vLedPositions[iIdx][0];
		let iPxY = vLedPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		packet[vLedMap[iIdx] * 3 + 11] = col[0];
		packet[vLedMap[iIdx] * 3 + 12] = col[1];
		packet[vLedMap[iIdx] * 3 + 13] = col[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
	Apply();
}

export function render(): void {
	SendPacket();

	if (DpiControl && savedDpi1 != dpi1) {
		setDPIRazer(dpi1);
	}

	if (SavedmousePolling != mousePolling) {
		setPollingRazer(mousePolling);
	}
}

export function shutdown() {
	ChangeControlMode(HARDWARE);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage === 0x0002;
}
