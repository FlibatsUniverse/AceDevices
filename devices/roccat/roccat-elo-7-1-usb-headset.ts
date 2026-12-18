import { writeHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-elo-7-1-usb-headset',
	name: 'Roccat Elo 7.1 USB',
	vendor: 'roccat',
	kind: 'headset',
	usb: [{ vid: 0x1e7d, pid: 0x3a34 }],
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
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

const vKeys = [0];
const vLedNames = ['Cans'];
const vLedPositions = [[1, 0]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	writeHex('ff 01 ', 16);

	writeHex('ff 02 ', 16);
	hid.pause(10);
	writeHex('ff 03 00 01', 16);
	hid.pause(10);
	writeHex('ff 04 00 00 f4', 16);
	hid.pause(10);
	writeHex('ff 01', 16);
	hid.pause(10);
}

export function render(): void {
	sendZone();
}

export function shutdown() {
	sendZone(true);
}

function sendZone(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0xff;
	packet[1] = 0x04;

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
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

		packet[vKeys[iIdx] * 3 + 4] = col[0];
		packet[vKeys[iIdx] * 3 + 5] = col[1];
		packet[vKeys[iIdx] * 3 + 6] = col[2];
	}

	hid.write(packet, 17);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}
