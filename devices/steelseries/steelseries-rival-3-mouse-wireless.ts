import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-rival-3-mouse-wireless',
	name: 'SteelSeries Rival 3 Wireless',
	vendor: 'steelseries',
	kind: 'mouse',
	usb: [{ vid: 0x1038, pid: 0x1830 }],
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

const vLedNames = ['Scroll Zone 1', 'Scroll Zone 2'];

const vLedPositions = [
	[1, 0],
	[1, 0],
];

let savedDpi1;

export function init(): void {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x09;
	hid.write(packet, 69);

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function shutdown() {
	SendColorPacket(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}

function SendColorPacket(shutdown = false) {
	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0xe8;
	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x03;
	packet[0x05] = 0x30;
	packet[0x07] = 0x10;
	packet[0x08] = 0x27;

	packet[23] = 0x01;

	packet[31] = 0x01;

	for (let iIdx = 0; iIdx < 2; iIdx++) {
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

		const iLedIdx = 32 + iIdx * 3;
		packet[iLedIdx] = color[0];
		packet[iLedIdx + 1] = color[1];
		packet[iLedIdx + 2] = color[2];
	}

	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x03;
	packet[0x02] = 0x00;
	packet[0x03] = 0x30;
	packet[0x04] = 0x00;
	packet[0x05] = 0x2c;
	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x05;
	packet[0x02] = 0x00;
	packet[0x03] = 0x10;
	packet[0x04] = 0xff;
	packet[0x09] = 0x5c;
	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x1c;
	packet[0x02] = 0x00;
	packet[0x03] = 0x55;
	packet[0x04] = 0x00;
	packet[0x05] = 0x0e;
	packet[0x06] = 0x01;
	packet[0x07] = 0x01;
	hid.write(packet, 65);

	hid.pause(100);
}

export function render(): void {
	SendColorPacket();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}

	hid.pause(1);
}

function setDpi(dpi?: any) {
	savedDpi1 = dpi1;

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x20;
	packet[0x02] = 0x01;
	packet[0x03] = 0x01;
	packet[0x04] = Math.floor(dpi / 100);
	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0xa0;
	hid.write(packet, 65);

	packet[0x00] = 0x00;
	packet[0x01] = 0xe8;
	hid.write(packet, 65);
}
