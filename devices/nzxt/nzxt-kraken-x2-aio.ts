import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'nzxt/nzxt-kraken-x2-aio',
	name: 'NZXT Kraken X2',
	vendor: 'nzxt',
	kind: 'cooler',
	usb: [{ vid: 0x1e71, pid: 0x170e }],
	grid: [9, 9],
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

const vLedNames = ['Led 1', 'Led 2', 'Led 3', 'Led 4', 'Led 5', 'Led 6', 'Led 7', 'Led 8', 'Led 9', 'Logo'];

const vLedPositions = [
	[4, 0],
	[5, 2],
	[7, 3],
	[5, 5],
	[4, 7],
	[3, 5],
	[1, 3],
	[3, 2],
	[4, 1],
	[4, 4],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}
export function init(): void {}

export function render(): void {
	sendColors();
	sendLogo();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
		sendLogo('#000000');
	} else {
		sendColors(shutdownColor);
		sendLogo(shutdownColor);
	}
}

function sendColors(overrideColor?: any) {
	const packet: any[] = [];

	packet[0] = 0x02;
	packet[1] = 0x4c;
	packet[2] = 0x02;
	packet[3] = 0x00;

	packet[4] = 0x04;
	packet[4] |= 0 << 3;
	packet[4] |= 0 << 5;

	for (let iIdx = 0; iIdx < 9; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		const iLedIdx = iIdx * 3 + 5;
		packet[iLedIdx] = col[0];
		packet[iLedIdx + 1] = col[1];
		packet[iLedIdx + 2] = col[2];
	}

	hid.write(packet, 64);
	hid.pause(1);
}

function sendLogo(overrideColor?: any) {
	const packet: any[] = [];

	packet[0] = 0x02;
	packet[1] = 0x4c;
	packet[2] = 0x01;
	packet[3] = 0x00;

	packet[4] = 0x04;
	packet[4] |= 0 << 3;
	packet[4] |= 0 << 5;

	const iPxX = vLedPositions[9][0];
	const iPxY = vLedPositions[9][1];
	let col;

	if (overrideColor) {
		col = hexToRgb(overrideColor);
	} else if (LightingMode === 'Forced') {
		col = hexToRgb(forcedColor);
	} else {
		col = leds.color(iPxX, iPxY);
	}

	packet[5] = col[1];
	packet[6] = col[0];
	packet[7] = col[2];

	hid.write(packet, 64);
	hid.pause(1);
}
