import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-apex-3-tkl-keyboard',
	name: 'SteelSeries Apex 3 TKL',
	vendor: 'steelseries',
	kind: 'keyboard',
	usb: [{ vid: 0x1038, pid: 0x1622 }],
	grid: [10, 3],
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

const vLedNames = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5', 'Zone 6', 'Zone 7', 'Zone 8'];

const vLedPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
];

export function init(): void {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x90;
	packet[0x02] = 0x00;
	packet[0x03] = 0x00;
	packet[0x04] = 0x00;

	hid.write(packet, 65);
}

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
	return endpoint.interface === 1 && endpoint.usage === 1;
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x21;
	packet[0x02] = 0xff;

	for (let idx = 0; idx < vLedPositions.length; idx++) {
		const iPxX = vLedPositions[idx][0];
		const iPxY = vLedPositions[idx][1];

		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		packet[idx * 3 + 3] = col[0];
		packet[idx * 3 + 4] = col[1];
		packet[idx * 3 + 5] = col[2];
		packet[0x39] = 0xff;
	}

	hid.write(packet, 65);
	Apply();
}

function Apply() {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x23;
	packet[0x02] = 0x10;

	hid.write(packet, 65);
}

export function render(): void {
	sendColors();
}
