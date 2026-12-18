import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-sensi-ten-mouse',
	name: 'SteelSeries Sensi Ten',
	vendor: 'steelseries',
	kind: 'mouse',
	usb: [{ vid: 0x1038, pid: 0x1832 }],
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
			step: '50',
			type: 'number',
			min: '200',
			max: '12400',
			default: '800',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;

const vLedNames = ['Logo', 'Scroll'];

const vLedPositions = [
	[1, 2],
	[1, 0],
];

let savedDpi1;

export function init(): void {
	if (DpiControl) {
		setDpi(1, dpi1);
	}
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function shutdown() {
	SendColorPacket(vLedPositions[0], 0, true);
	SendColorPacket(vLedPositions[1], 1, true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}

function SendColorPacket(Position?: any, zone?: any, shutdown = false) {
	const packet: any[] = [];
	const iPxX = Position[0];
	const iPxY = Position[1];
	let color;

	if (shutdown) {
		color = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iPxX, iPxY);
	}

	packet[0x00] = 0x00;
	packet[0x01] = 0x5b;
	packet[0x02] = 0x00;
	packet[0x03] = zone;
	packet[0x04] = 0x10;
	packet[0x05] = 0x27;
	packet[20] = 0x01;
	packet[28] = 0x01;
	packet[29] = color[0];
	packet[30] = color[1];
	packet[31] = color[2];
	packet[32] = color[0];
	packet[33] = color[1];
	packet[34] = color[2];

	hid.sendReport(packet, 263);
	hid.pause(1);
}

export function render(): void {
	SendColorPacket(vLedPositions[0], 0);
	SendColorPacket(vLedPositions[1], 1);

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(1, dpi1);
	}

	hid.pause(1);
}

function setDpi(channel?: any, dpi?: any) {
	savedDpi1 = dpi1;

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x55;
	packet[2] = 0x00;
	packet[3] = channel;
	packet[4] = channel;
	packet[5] = dpi / 50;
	hid.write(packet, 65);

	var packet: any[] = [0x00, 0x59];
	hid.write(packet, 65);
}
