import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-kone-xp-air-mouse-wired',
	name: 'Roccat Kone XP Air - Wired',
	vendor: 'roccat',
	kind: 'mouse',
	usb: [{ vid: 0x1e7d, pid: 0x2cb2 }],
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
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

const vLedNames = ['Scroll Wheel', 'Left Front', 'Right Front', 'Left Back', 'Right Back'];
const vLedPositions = [
	[1, 0],
	[0, 1],
	[2, 1],
	[0, 2],
	[2, 2],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.sendReport([0x06, 0x00, 0x13, 0x07, 0x02], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x00, 0x04], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x00, 0x05], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x35, 0x07], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x00, 0x04], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x00, 0x05], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x4e, 0x06, 0x04, 0x01, 0x01, 0x01, 0xff], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x44, 0x07], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x49, 0x06, 0x01, 0x04], 30);
	hid.pause(30);
	hid.sendReport([0x06, 0x00, 0x44, 0x07], 30);
}

export function render(): void {
	sendZone();
}

export function shutdown() {
	sendZone(true);
}

function sendZone(shutdown = false) {
	const packet = [0x06, 0x00, 0x4d, 0x06, 0x15, 0x6d, 0x70, 0x61, 0x00];

	for (let iIdx = 0; iIdx < vLedNames.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		packet[iIdx * 3 + 8] = col[0];
		packet[iIdx * 3 + 9] = col[1];
		packet[iIdx * 3 + 10] = col[2];
	}

	hid.sendReport(packet, 30);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2 && endpoint.usage === 0xff00;
}
