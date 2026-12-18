import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-rog-balteus-qi',
	name: 'Asus ROG Balteus Qi',
	vendor: 'asus',
	kind: 'mousepad',
	usb: [{ vid: 0x0b05, pid: 0x1890 }],
	grid: [8, 11],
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

const vLedNames = [
	'Zone 1',
	'Zone 2',
	'Zone 3',
	'Zone 4',
	'Zone 5',
	'Zone 6',
	'Zone 7',
	'ROG Logo',
	'Zone 9',
	'Zone 10',
	'Zone 11',
	'Zone 12',
	'Zone 13',
	'Zone 14',
	'Zone 15',
];

const vLedPositions = [
	[1, 2],
	[1, 4],
	[1, 6],
	[1, 8],
	[1, 10],
	[3, 10],
	[5, 10],
	[7, 10],
	[7, 8],
	[7, 6],
	[7, 4],
	[7, 2],
	[7, 0],
	[5, 0],
	[3, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	sendZone();
}

export function shutdown() {
	sendZone(true);
}

function sendZone(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0xee;
	packet[0x01] = 0xc0;
	packet[0x02] = 0x81;
	packet[0x03] = 0x00;

	for (let iIdx = 0; iIdx < 15; iIdx++) {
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

		const iLedIdx = 5 + iIdx * 4;
		packet[iLedIdx] = 0x00;
		packet[iLedIdx + 1] = color[0];
		packet[iLedIdx + 2] = color[1];
		packet[iLedIdx + 3] = color[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return (endpoint.interface === -1 || endpoint.interface === 0) && endpoint.usage === 0x0001;
}
