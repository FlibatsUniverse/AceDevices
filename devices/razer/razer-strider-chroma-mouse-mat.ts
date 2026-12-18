import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-strider-chroma-mouse-mat',
	name: 'Razer Strider Chroma',
	vendor: 'razer',
	kind: 'mousepad',
	usb: [{ vid: 0x1532, pid: 0x0c05 }],
	grid: [10, 3],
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
		{
			property: 'ShutdownBehavior',
			group: 'lighting',
			label: 'Shutdown behavior',
			type: 'combobox',
			values: ['ShutdownColor', 'HardwareMode'],
			default: 'ShutdownColor',
			tooltip: 'Select shutdown behavior!',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let ShutdownBehavior: any;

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
];

const vLedPositions = [
	[0, 2],
	[1, 2],
	[2, 2],
	[3, 2],
	[4, 2],
	[5, 2],
	[6, 2],
	[7, 2],
	[8, 2],
	[9, 1],
	[8, 0],
	[7, 0],
	[6, 0],
	[5, 0],
	[4, 0],
	[3, 0],
	[2, 0],
	[1, 0],
	[0, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

function SendColorPacket(shutdown = false) {
	const packet = new Array(91).fill(0);
	packet[2] = 0x1f;
	packet[6] = 0x3e;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[13] = 0x12;

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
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

		const iLedIdx = iIdx * 3 + 14;
		packet[iLedIdx] = color[0];
		packet[iLedIdx + 1] = color[1];
		packet[iLedIdx + 2] = color[2];
	}

	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
}

export function render(): void {
	SendColorPacket();
	hid.pause(1);
}

export function shutdown() {
	if (ShutdownBehavior == 'ShutdownColor') {
		SendColorPacket(true);
	} else {
		returnToHardwareMode();
	}
}

function returnToHardwareMode() {
	const packet = new Array(91).fill(0);
	packet[2] = 0x1f;
	packet[6] = 0x0c;
	packet[7] = 0x0f;
	packet[8] = 0x82;
	packet[9] = 0x01;
	packet[10] = 0x05;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
	hid.pause(1);
	packet[8] = 0x02;
	packet[9] = 0x01;
	packet[10] = 0x00;
	packet[11] = 0x04;
	packet[12] = 0x02;
	packet[13] = 0x28;
	packet[14] = 0x02;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
	hid.pause(1);
	packet[6] = 0x02;
	packet[7] = 0x00;
	packet[8] = 0x84;
	packet[9] = 0x00;
	packet[10] = 0x00;
	packet[11] = 0x00;
	packet[12] = 0x00;
	packet[13] = 0x00;
	packet[14] = 0x00;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
	hid.pause(1);
	packet[8] = 0x04;
	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage === 0x0002;
}
