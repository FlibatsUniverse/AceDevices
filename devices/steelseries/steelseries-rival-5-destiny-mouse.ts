import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-rival-5-destiny-mouse',
	name: 'SteelSeries Rival 5 Destiny',
	vendor: 'steelseries',
	kind: 'mouse',
	usb: [{ vid: 0x1038, pid: 0x183e }],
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
			max: '18000',
			default: '800',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;

const vLedNames = ['ScrollWheel', 'Left1', 'Right1', 'Left2', 'Right2', 'Left3', 'Right3', 'Left4', 'Right4', 'Logo'];

const vLedPositions = [
	[3, 0],
	[1, 2],
	[5, 2],
	[2, 3],
	[4, 3],
	[1, 4],
	[5, 4],
	[0, 5],
	[6, 5],
	[3, 6],
];

let savedDpi1;

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x09;
	hid.write(packet, 65);

	if (DpiControl) {
		setDpi(dpi1);
	}
}

export function render(): void {
	SendColorPacket();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}
}

export function shutdown() {
	SendColorPacket(true);
}

function SendColorPacket(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x21;
	packet[0x02] = 0xff;
	packet[0x03] = 0x03;

	for (let iIdx = 0; iIdx < 10; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iLedIdx = 4 + iIdx * 3;
		packet[iLedIdx] = color[0];
		packet[iLedIdx + 1] = color[1];
		packet[iLedIdx + 2] = color[2];
	}

	hid.write(packet, 65);
}

function setDpi(dpi?: any) {
	savedDpi1 = dpi1;

	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x2d;
	packet[0x02] = 0x05;
	packet[0x03] = 0x02;
	packet[0x04] = 0x11;
	packet[0x05] = 0x17;
	packet[0x06] = dpi / 100;
	hid.write(packet, 64);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
