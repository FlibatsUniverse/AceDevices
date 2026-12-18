import { hexToRgb } from '../../lib/color';
import { sendReportHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'roccat/roccat-aimo-wide-mousepad',
	name: 'Roccat AIMO Pad Wide',
	vendor: 'roccat',
	kind: 'mousepad',
	usb: [{ vid: 0x1e7d, pid: 0x343b }],
	grid: [2, 2],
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

export function init(): void {
	sendReportHex('01 FF 00 00 00', 5);
}

export function shutdown() {
	sendReportHex('01 00 00 00 00', 5);
}

const vKeys = [0, 1];

const vKeyPositions = [
	[0, 0],
	[1, 0],
];
const vKeyNames = ['Left Led', 'Right Led'];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	hid.setEndpoint(3, 0, 1);

	const packet: any[] = [];
	packet[0x00] = 0x03;

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		packet[iIdx * 4 + 1] = col[0];
		packet[iIdx * 4 + 2] = col[1];
		packet[iIdx * 4 + 3] = col[2];
		packet[iIdx * 4 + 4] = 0xff;
	}

	hid.sendReport(packet, 9);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage_page === 0xff01;
}
