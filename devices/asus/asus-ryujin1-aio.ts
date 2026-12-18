import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-ryujin1-aio',
	name: 'ASUS ROG Ryujin I',
	vendor: 'asus',
	kind: 'cooler',
	usb: [{ vid: 0x0b05, pid: 0x18ae }],
	grid: [5, 5],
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

const vLedNames = ['LED 1', 'LED 2', 'LED 3', 'LED 4', 'LED 5'];

const vLedPos = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPos;
}

export function init(): void {
	hid.write([0xec, 0x3b, 0x00, 0xe3, 0xff], 65);
}

export function render(): void {
	sendColors();
}

export function shutdown() {
	sendColors(true);
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	let color;

	packet[0x00] = 0xec;
	packet[0x01] = 0x40;
	packet[0x02] = 0x80;
	packet[0x03] = 0x00;
	packet[0x04] = 0x05;

	for (let iIdx = 0; iIdx < vLedPos.length; iIdx++) {
		const iPxX = vLedPos[iIdx][0];
		const iPxY = vLedPos[iIdx][1];

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode == 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iLedIdx = iIdx * 3 + 5;

		packet[iLedIdx] = color[0];
		packet[iLedIdx + 1] = color[1];
		packet[iLedIdx + 2] = color[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 0 &&
		endpoint.usage === 0x00a1 &&
		endpoint.usage_page === 0xff72 &&
		endpoint.collection === 0x0000
	);
}
