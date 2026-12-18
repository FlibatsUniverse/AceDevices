import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'creative-labs/creative-sound-blasterx-katana-soundbar',
	name: 'Sound BlasterX Katana',
	vendor: 'creative-labs',
	kind: 'speaker',
	usb: [{ vid: 0x041e, pid: 0x3247 }],
	grid: [100, 5],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '000000',
		},
		{
			property: 'LightingMode',
			label: 'Lighting Mode',
			type: 'combobox',
			values: ['Canvas', 'Forced'],
			default: 'Canvas',
		},
		{
			property: 'forcedColor',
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

const vKeyNames = ['Led 1', 'Led 2', 'Led 3', 'Led 4', 'Led 5', 'Led 6', 'Led 7'];

const vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
];

export function init(): void {}

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function render(): void {
	SendColorPalette();
}

export function shutdown() {
	SendColorPalette(true);
}

function SendColorPalette(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x5a;
	packet[0x02] = 0x3a;
	packet[0x03] = 0x21;
	packet[0x04] = 0x0a;
	packet[0x05] = 0x00;
	packet[0x06] = 0x03;
	packet[0x07] = 0x01;
	packet[0x08] = 0x02;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		let col;
		const offset = 9 + iIdx * 4;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		packet[offset] = 0xff;
		packet[offset + 1] = col[2];
		packet[offset + 2] = col[1];
		packet[offset + 3] = col[0];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 4;
}
