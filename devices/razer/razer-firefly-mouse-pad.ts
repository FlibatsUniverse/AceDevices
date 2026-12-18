import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-firefly-mouse-pad',
	name: 'Razer FireFly Hard Edition',
	vendor: 'razer',
	kind: 'mousepad',
	usb: [{ vid: 0x1532, pid: 0x0c00 }],
	grid: [10, 10],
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
];
const vLedPositions = [
	[9, 0],
	[9, 2],
	[9, 4],
	[9, 6],
	[9, 7],
	[7, 7],
	[7, 5],
	[7, 3],
	[7, 1],
	[6, 1],
	[5, 1],
	[4, 1],
	[3, 0],
	[2, 0],
	[1, 0],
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
	packet[6] = 0x2f;
	packet[7] = 0x03;
	packet[8] = 0x0c;
	packet[9] = 0x00;
	packet[10] = 0x0e;

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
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
		const iLedIdx = iIdx * 3 + 11;
		packet[iLedIdx] = col[0];
		packet[iLedIdx + 1] = col[1];
		packet[iLedIdx + 2] = col[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
	hid.pause(1);
}

function Apply() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x02;
	packet[7] = 0x03;
	packet[8] = 0x0a;
	packet[9] = 0x05;

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

export function render(): void {
	SendPacket();
	Apply();
}

export function shutdown() {
	SendPacket(true);
	Apply();
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage === 0x0002;
}
