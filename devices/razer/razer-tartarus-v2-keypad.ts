import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-tartarus-v2-keypad',
	name: 'Razer Tartarus V2',
	vendor: 'razer',
	kind: 'keyboard',
	usb: [{ vid: 0x1532, pid: 0x022b }],
	grid: [6, 7],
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
	'Key 01',
	'Key 02',
	'Key 03',
	'Key 04',
	'Key 05',
	'Key 06',
	'Key 07',
	'Key 08',
	'Key 09',
	'Key 10',
	'Key 11',
	'Key 12',
	'Key 13',
	'Key 14',
	'Key 15',
	'Key 16',
	'Key 17',
	'Key 18',
	'Key 19',
	'Scroll Wheel',
	'Key 20',
];

const vLedPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[0, 1],
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[0, 2],
	[1, 2],
	[2, 2],
	[3, 2],
	[4, 2],
	[0, 3],
	[1, 3],
	[2, 3],
	[3, 3],
	[4, 4],
	[5, 6],
];

const vRowKeys = [
	[0, 1, 2, 3, 4],
	[5, 6, 7, 8, 9],
	[10, 11, 12, 13, 14],
	[15, 16, 17, 18, 19, 20],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

function SendPacket(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x17;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[13] = 0x05;

	for (let iRow = 0; iRow <= 3; iRow++) {
		packet[11] = iRow;

		for (let iRowKey = 0; iRowKey < vRowKeys[iRow].length; iRowKey++) {
			const iPxX = vLedPositions[vRowKeys[iRow][iRowKey]][0];
			const iPxY = vLedPositions[vRowKeys[iRow][iRowKey]][1];
			var color;

			if (shutdown) {
				color = hexToRgb(shutdownColor);
			} else if (LightingMode === 'Forced') {
				color = hexToRgb(forcedColor);
			} else {
				color = leds.color(iPxX, iPxY);
			}
			const iLedIdx = iRowKey * 3 + 14;
			packet[iLedIdx] = color[0];
			packet[iLedIdx + 1] = color[1];
			packet[iLedIdx + 2] = color[2];
		}

		packet[89] = razerCrc(packet);
		hid.sendReport(packet, 91);
	}
}

export function render(): void {
	SendPacket();
}

export function shutdown() {
	SendPacket(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
