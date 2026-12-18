import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-pg43uq-monitor',
	name: 'ASUS PG43UQ',
	vendor: 'asus',
	kind: 'monitor',
	usb: [{ vid: 0x0b05, pid: 0x1931 }],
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

const vLedNames = ['Logo'];

const vLedPositions = [[0, 0]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	sendColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendColors(shutdownColor);
	}
}

function sendColors(overrideColor?: any) {
	const iPxX = vLedPositions[0][0];
	const iPxY = vLedPositions[0][1];
	let color;

	if (overrideColor) {
		color = hexToRgb(overrideColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iPxX, iPxY);
	}

	hid.sendReport([0x03, 0x02, 0xa1, 0x80, 0x20, 0x01, 0x00, 0x00], 8);
	hid.sendReport([0x03, 0x02, 0xa1, 0x80, 0x30, 0x01, 0x00, 0x00], 8);
	hid.sendReport([0x03, 0x02, 0xa1, 0x80, 0xa0, 0x01, 0x00, 0x00], 8);

	hid.sendReport([0x03, 0x02, 0xa1, 0x80, 0x00, color[0], 0x00, 0x00], 8);
	hid.sendReport([0x03, 0x02, 0xa1, 0x80, 0x01, color[2], 0x00, 0x00], 8);
	hid.sendReport([0x03, 0x02, 0xa1, 0x80, 0x02, color[1], 0x00, 0x00], 8);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
