import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-rival-650-mouse',
	name: 'SteelSeries Rival 650',
	vendor: 'steelseries',
	kind: 'mouse',
	usb: [
		{ vid: 0x1038, pid: 0x172b },
		{ vid: 0x1038, pid: 0x1726 },
	],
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
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '12400',
			default: '800',
		},
		{
			property: 'send_delay1',
			label: 'RGB Packet Delay',
			step: '1',
			type: 'number',
			min: '0',
			max: '200',
			default: '60',
			tooltip:
				'Time in milliseconds in between rgb updates. Lower delay increases smoothness, but also increases chance of mouse locking up.',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;
declare let send_delay1: any;

export function deviceMessages() {
	return [
		{
			property: 'Limited Frame Rate',
			message: 'Limited Frame Rate',
			tooltip:
				"This device's firmware is limited to a slower refresh rate then other devices. Adjusting RGB Packet Delay may help, but may also increase instability",
		},
	];
}

const vLedNames = ['Scroll', 'Logo', 'Left1', 'Right1', 'Left2', 'Right2', 'Left3', 'Right3'];

const vLedPositions = [
	[3, 0],
	[3, 6],
	[2, 2],
	[4, 2],
	[1, 3],
	[5, 3],
	[0, 4],
	[6, 4],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	if (DpiControl) {
		setDpi(1, dpi1);
	}
}

export function render(): void {
	for (let i = 0; i < vLedPositions.length; i++) {
		SendColorPacket(vLedPositions[i]);
		sendZoneIdPacket(i);

		hid.pause(3);
	}
}

export function shutdown() {
	for (let i = 0; i < vLedPositions.length; i++) {
		SendColorPacket(vLedPositions[i], true);
		sendZoneIdPacket(i);
	}
}

export function ondpi1Changed() {
	setDpi(1, dpi1);
}

function SendColorPacket(Position?: any, shutdown = false) {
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
	packet[0x01] = 0x03;
	packet[0x05] = 0x30;
	packet[0x07] = 0x10;
	packet[0x08] = 0x27;
	packet[23] = 0x01;
	packet[31] = 0x04;
	packet[32] = color[0];
	packet[33] = color[1];
	packet[34] = color[2];
	packet[35] = 0x00;
	packet[40] = 0x00;
	packet[42] = 0x00;
	packet[45] = 0x00;
	packet[46] = 0x00;
	packet[47] = color[0];
	packet[48] = color[1];
	packet[49] = color[2];
	packet[50] = 0x00;

	hid.write(packet, 65);
	hid.pause(send_delay1);
}

function sendZoneIdPacket(zoneId?: any) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x05;
	packet[0x03] = 16 + zoneId;
	packet[0x04] = 0xff;
	packet[0x09] = 0x5c;
	hid.write(packet, 65);
	hid.pause(1);
}

function setDpi(channel?: any, dpi?: any) {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x15;
	packet[2] = channel;
	packet[3] = dpi / 100 - 1;
	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
