import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-rival-prime-mouse',
	name: 'SteelSeries Rival Prime',
	vendor: 'steelseries',
	kind: 'mouse',
	usb: [{ vid: 0x1038, pid: 0x182e }],
	grid: [4, 4],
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
			min: '50',
			max: '12400',
			default: '800',
		},
		{
			property: 'pollingrate1',
			label: 'Polling Rate',
			step: '125',
			type: 'number',
			min: '125',
			max: '100',
			default: '1000',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;
declare let pollingrate1: any;

const vLedNames = ['Scroll Wheel'];

const vLedPositions = [[2, 0]];

let savedDpi1;

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	if (DpiControl) {
		setDpi(dpi1);
		setPollingRate(pollingrate1);
	}
}

export function render(): void {
	SendColorPacket();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}

	hid.pause(1);
}

export function shutdown() {
	SendColorPacket(true);
}

function SendColorPacket(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x62;
	packet[0x02] = 0x01;

	for (let iIdx = 0; iIdx < 1; iIdx++) {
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

		packet[0x03] = color[0];
		packet[0x04] = color[1];
		packet[0x05] = color[2];

		packet[18] = color[0];
		packet[19] = color[1];
		packet[20] = color[2];
	}

	hid.write(packet, 643);

	hid.pause(1);
}

function setDpi(dpi?: any) {
	savedDpi1 = dpi1;

	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x61;
	packet[0x02] = 0x01;
	packet[0x03] = 0x00;
	packet[0x04] = dpi / 50;

	hid.write(packet, 65);
	hid.pause(1);
}

function setPollingRate(pollingrate?: any) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x5d;
	packet[0x02] = pollingrate;

	hid.write(packet, 65);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
