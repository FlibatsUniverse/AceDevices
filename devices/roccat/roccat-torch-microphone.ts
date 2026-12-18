import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-torch-microphone',
	name: 'Roccat Torch',
	vendor: 'roccat',
	kind: 'microphone',
	usb: [{ vid: 0x1e7d, pid: 0x3a56 }],
	grid: [1, 1],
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

const vLedNames = ['Led 1'];

const vLedPositions = [[0, 0]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.write([0x00, 0x80, 0x80], 6);
	hid.pause(100);
	hid.write([0x00, 0x80, 0x02, 0x00, 0x00, 0x00], 6);
	hid.pause(100);
	hid.write([0x00, 0x80, 0x02, 0x00, 0x00, 0x00], 6);
	hid.pause(100);
	hid.write([0x00], 6);
	hid.pause(100);
}

export function render(): void {
	sendZone();
	hid.pause(7);
	hid.write([0x00], 6);
}

export function shutdown() {
	sendZone(true);
}

function sendZone(shutdown = false) {
	const packet = [0x00, 0x80];

	const iPxX = vLedPositions[0][0];
	const iPxY = vLedPositions[0][1];
	let col;

	if (shutdown) {
		col = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		col = hexToRgb(forcedColor);
	} else {
		col = leds.color(iPxX, iPxY);
	}

	packet[0x02] = col[0] >> 3;
	packet[0x03] = (col[0] >> 6) | (col[1] >> 2);
	packet[0x04] = (col[1] >> 7) | (col[2] >> 2);

	hid.write(packet, 6);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}
