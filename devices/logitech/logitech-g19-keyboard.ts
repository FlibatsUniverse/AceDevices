import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'logitech/logitech-g19-keyboard',
	name: 'Logitech G19',
	vendor: 'logitech',
	kind: 'keyboard',
	usb: [{ vid: 0x046d, pid: 0xc229 }],
	grid: [24, 9],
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
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

const vLedNames = ['Full Zone'];
const vLedPositions = [[1, 0]];

export function init(): void {}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function shutdown() {
	sendColors(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1 && endpoint.usage === 0;
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	let color;

	if (shutdown) {
		color = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(1, 0);
	}

	packet[0x00] = 0x07;
	packet[0x01] = color[0];
	packet[0x02] = color[1];
	packet[0x03] = color[2];

	hid.sendReport(packet, 4);
}
