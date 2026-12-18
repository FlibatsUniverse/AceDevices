import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-rival-700-mouse',
	name: 'SteelSeries Rival 700',
	vendor: 'steelseries',
	kind: 'mouse',
	usb: [{ vid: 0x1038, pid: 0x1700 }],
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
			label: 'DPI',
			step: '100',
			type: 'number',
			min: '400',
			max: '15600',
			default: '1500',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '100',
			type: 'number',
			min: '400',
			max: '15600',
			default: '1500',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;
declare let dpi2: any;

const vLedNames = ['Logo', 'Scroll'];

const vLedPositions = [
	[1, 2],
	[1, 0],
];

let savedDpi1;
let savedDpi2;
export function init(): void {
	if (DpiControl) {
		setDpi(1, dpi1);
		setDpi(2, dpi2);
	}
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function shutdown() {
	for (let i = 0; i < vLedPositions.length; i++) {
		SendColorPacket(i, true);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}

export function sendVibrationPacket(type?: any) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x59;
	packet[0x02] = 0x01;
	packet[0x03] = 0x00;
	packet[0x04] = type;

	hid.write(packet, 32);
}

function SendColorPacket(zoneid?: any, shutdown = false) {
	const packet: any[] = [];
	const iPxX = vLedPositions[zoneid][0];
	const iPxY = vLedPositions[zoneid][1];

	let color;

	if (shutdown) {
		color = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iPxX, iPxY);
	}

	packet[0x00] = 0x00;
	packet[0x01] = 0x05;
	packet[0x02] = 0x00;
	packet[0x03] = zoneid;
	packet[0x04] = color[0];
	packet[0x05] = color[1];
	packet[0x06] = color[2];
	packet[0x07] = 0xff;
	packet[0x08] = 0x32;
	packet[0x09] = 0xc8;
	packet[0x0a] = 0xc8;
	packet[0x0d] = 0x01;
	packet[0x0e] = zoneid;

	hid.sendReport(packet, 579);
	hid.pause(1);
}

export function render(): void {
	for (let i = 0; i < vLedPositions.length; i++) {
		SendColorPacket(i);
	}

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(1, dpi1);
	}

	if (savedDpi2 != dpi2 && DpiControl) {
		setDpi(2, dpi2);
	}

	hid.pause(1);
	sendVibrationPacket();
}

function setDpi(channel?: any, dpi?: any) {
	savedDpi1 = dpi1;

	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x03;
	packet[2] = 0x00;
	packet[3] = channel;
	packet[4] = dpi / 100 - 1;
	packet[6] = 0x42;
	hid.write(packet, 33);
}
