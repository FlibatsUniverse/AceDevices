import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-charging-pad',
	name: 'Razer Charging Pad',
	vendor: 'razer',
	kind: 'other',
	usb: [{ vid: 0x1532, pid: 0x0f26 }],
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

const vLedNames = [
	'Ring Led 1',
	'Ring Led 2',
	'Ring Led 3',
	'Ring Led 10',
	'Ring Led 4',
	'Ring Led 9',
	'Ring Led 5',
	'Ring Led 8',
	'Ring Led 7',
	'Ring Led 6',
];
const vLedPositions = [
	[1, 0],
	[2, 1],
	[3, 1],
	[0, 1],
	[4, 1],
	[0, 2],
	[4, 2],
	[1, 3],
	[2, 3],
	[3, 3],
];
const vLedMapping = [0, 9, 8, 1, 7, 2, 6, 3, 4, 5];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x02;
	packet[7] = 0x00;
	packet[8] = 0x04;
	packet[9] = 0x03;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x06;
	packet[7] = 0x0f;
	packet[8] = 0x02;
	packet[9] = 0x00;
	packet[10] = 0x00;
	packet[11] = 0x03;
	packet[12] = 0x02;
	packet[13] = 0x01;

	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x03;
	packet[7] = 0x0f;
	packet[8] = 0x04;
	packet[9] = 0x01;
	packet[10] = 0x00;
	packet[11] = 0x0ff;

	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);

	for (let i = 0x20; i <= 0x22; i++) {
		var packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0x00;
		packet[2] = 0x1f;
		packet[3] = 0x00;
		packet[4] = 0x00;
		packet[5] = 0x00;
		packet[6] = 0x03;
		packet[7] = 0x0f;
		packet[8] = 0x04;
		packet[9] = 0x01;
		packet[10] = i;
		packet[11] = 0x0ff;

		packet[89] = razerCrc(packet);
		hid.sendReport(packet, 91);
	}
}

function SendPacket(shutdown = false) {
	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x23;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[11] = 0;
	packet[13] = 0x09;

	for (let iIdx = 0; iIdx < vLedMapping.length; iIdx++) {
		var iPxX = vLedPositions[iIdx][0];
		var iPxY = vLedPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		packet[vLedMapping[iIdx] * 3 + 14] = col[0];
		packet[vLedMapping[iIdx] * 3 + 15] = col[1];
		packet[vLedMapping[iIdx] * 3 + 16] = col[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
	hid.pause(1);

	for (let mode = 0x20; mode < 0x23; mode++) {
		var packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0x00;
		packet[2] = 0x1f;
		packet[3] = 0x00;
		packet[4] = 0x00;
		packet[5] = 0x00;
		packet[6] = 0x09;
		packet[7] = 0x0f;
		packet[8] = 0x02;
		packet[9] = 0x01;
		packet[10] = mode;
		packet[11] = 0x01;
		packet[12] = 0x00;
		packet[13] = 0x02;
		packet[14] = 0x01;

		var iPxX = vLedPositions[0][0];
		var iPxY = vLedPositions[0][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(3, 3);
		}

		packet[15] = col[0];
		packet[16] = col[1];
		packet[17] = col[2];

		packet[89] = razerCrc(packet);

		hid.sendReport(packet, 91);
	}
}

export function render(): void {
	SendPacket();
}

export function shutdown() {
	SendPacket(true);

	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x03;
	packet[7] = 0x0f;
	packet[8] = 0x04;
	packet[9] = 0x01;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
