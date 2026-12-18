import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-rival-600-mouse',
	name: 'SteelSeries Rival 600',
	vendor: 'steelseries',
	kind: 'mouse',
	usb: [{ vid: 0x1038, pid: 0x1724 }],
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
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;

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

let savedDpi1;

export function init(): void {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x33;
	packet[0x02] = 0x00;
	packet[0x03] = 0x31;
	packet[0x04] = 0x00;
	packet[0x05] = 0x00;
	packet[0x06] = 0x00;
	packet[0x07] = 0x00;
	packet[0x08] = 0x32;
	hid.write(packet, 33);

	if (DpiControl) {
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
	for (let i = 0; i < vLedPositions.length; i++) {
		SendColorPacket(vLedPositions[i], true);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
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
	packet[0x04] = 0x55;
	packet[0x05] = 0x00;
	packet[0x06] = 0x91;
	packet[0x07] = 0x00;
	packet[0x08] = zoneid;
	packet[0x09] = 0x10;
	packet[10] = 0x27;
	packet[25] = 0x01;
	packet[30] = 0x04;
	packet[31] = color[0];
	packet[32] = color[1];
	packet[33] = color[2];
	packet[34] = 0xff;
	packet[39] = 0xff;
	packet[41] = 0x54;
	packet[44] = 0xff;
	packet[45] = 0x54;
	packet[46] = color[0];
	packet[47] = color[1];
	packet[48] = color[2];
	packet[49] = 0x56;

	hid.sendReport(packet, 579);
	hid.pause(1);
}

export function render(): void {
	for (let i = 0; i < 8; i++) {
		SendColorPacket(i);
	}

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(1, dpi1);
	}

	hid.pause(1);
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
