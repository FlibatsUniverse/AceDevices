import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-aerox-3-mouse',
	name: 'SteelSeries Aerox 3',
	vendor: 'steelseries',
	kind: 'mouse',
	usb: [{ vid: 0x1038, pid: 0x1836 }],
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

const vLedNames = ['Front Zone', 'Mid Zone', 'Rear Zone'];

const vLedPositions = [
	[1, 0],
	[1, 1],
	[1, 2],
];

let savedDpi1;

export function init(): void {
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
	SendColorPacket(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}

function SendColorPacket(shutdown = false) {
	const zones = [1, 2, 4];

	for (let iIdx = 0; iIdx < 3; iIdx++) {
		const packet: any[] = [];
		packet[0x00] = 0x00;
		packet[0x01] = 0x21;

		packet[0x02] = zones[iIdx];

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

		const iLedIdx = 3 + iIdx * 3;
		packet[iLedIdx] = color[0];
		packet[iLedIdx + 1] = color[1];
		packet[iLedIdx + 2] = color[2];

		hid.write(packet, 65);
	}

	hid.pause(1);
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

	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x2d;
	packet[2] = 0x01;
	packet[3] = 0;
	packet[4] = dpi / 50;
	hid.write(packet, 65);
}
