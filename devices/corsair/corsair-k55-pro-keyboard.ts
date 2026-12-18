import { hexToRgb } from '../../lib/color';
import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'corsair/corsair-k55-pro-keyboard',
	name: 'Corsair K55 Pro',
	vendor: 'corsair',
	kind: 'keyboard',
	usb: [{ vid: 0x1b1c, pid: 0x1ba4 }],
	grid: [24, 8],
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
	writeHex('00 08 01 03 00 02', 65);
	writeHex('00 08 02 5F', 65);
	writeHex('00 08 0D 00 01', 65);
}

export function shutdown() {
	const packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 1;
	packet[0x03] = 3;
	packet[0x04] = 0;
	packet[0x05] = 1;
	hid.write(packet, 65);
}

const vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
];

const vKeyNames = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5'];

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
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x08;
	packet[2] = 0x06;
	packet[3] = 0x00;
	packet[4] = 0x12;
	packet[5] = 0x00;
	packet[6] = 0x00;
	packet[7] = 0x00;
	packet[8] = 0x00;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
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

		packet[iIdx + 9] = col[0];
		packet[iIdx + 15] = col[1];
		packet[iIdx + 21] = col[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
