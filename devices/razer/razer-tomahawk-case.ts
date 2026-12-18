import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-tomahawk-case',
	name: 'Razer Tomahawk ATX Case',
	vendor: 'razer',
	kind: 'controller',
	usb: [{ vid: 0x1532, pid: 0x0f17 }],
	grid: [20, 2],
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
	'Led 1',
	'Led 2',
	'Led 3',
	'Led 4',
	'Led 5',
	'Led 6',
	'Led 7',
	'Led 8',
	'Led 9',
	'Led 10',
	'Led 11',
	'Led 12',
	'Led 13',
	'Led 14',
	'Led 15',
	'Led 16',
	'Led 17',
	'Led 18',
	'Led 19',
	'Led 20',
	'Led 21',
	'Led 22',
	'Led 23',
	'Led 24',
	'Led 25',
	'Led 26',
	'Led 27',
	'Led 28',
	'Led 29',
	'Led 30',
	'Led 31',
	'Led 32',
	'Led 33',
	'Led 34',
	'Led 35',
	'Led 36',
	'Led 37',
	'Led 38',
	'Led 39',
	'Led 40',
];
const vLedPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[15, 0],
	[16, 0],
	[17, 0],
	[18, 0],
	[19, 0],
	[0, 1],
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[5, 1],
	[6, 1],
	[7, 1],
	[8, 1],
	[9, 1],
	[10, 1],
	[11, 1],
	[12, 1],
	[13, 1],
	[14, 1],
	[15, 1],
	[16, 1],
	[17, 1],
	[18, 1],
	[19, 1],
];

const vLedDecode = [
	35, 25, 15, 5, 36, 26, 16, 6, 37, 27, 17, 7, 38, 28, 18, 8, 39, 29, 19, 9, 30, 20, 10, 0, 31, 21, 11, 1, 32, 22, 12,
	2, 33, 23, 13, 3, 34, 24, 14, 4,
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

function SendPacket(idx?: any, shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x35;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[9] = 0x00;
	packet[10] = 0x00;
	packet[11] = idx;
	packet[12] = 0x00;
	packet[13] = 0x0f;

	const chunk_start = idx * 10;
	const chunk_end = chunk_start + 10;

	for (let iIdx = chunk_start; iIdx < chunk_end; iIdx++) {
		const vLedPos: any[] = [];

		let i = 0;

		while (i < 40) {
			const iIdx = vLedDecode.indexOf(i);
			vLedPos.push(vLedPositions[iIdx]);
			i++;
		}

		const iPxX = vLedPos[iIdx][0];
		const iPxY = vLedPos[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		const iLedIdx = (iIdx % 10) * 3 + 32;
		packet[iLedIdx] = col[0];
		packet[iLedIdx + 1] = col[1];
		packet[iLedIdx + 2] = col[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
	hid.pause(1);
}

export function render(): void {
	SendPacket(0);
	SendPacket(1);
	SendPacket(2);
	SendPacket(3);
}

export function shutdown() {
	SendPacket(0, true);
	SendPacket(1, true);
	SendPacket(2, true);
	SendPacket(3, true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2 && endpoint.usage === 0x0002;
}
