import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-hs80-rgb-wired-gaming-headset',
	name: 'Corsair HS80 RGB Wired Gaming Headset',
	vendor: 'corsair',
	kind: 'headset',
	usb: [{ vid: 0x1b1c, pid: 0x0a88 }],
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
			default: '#000000',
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

function sendColor(shutdown = false) {
	let mxPxColor;
	const packet = new Array(16).fill(0x00);

	const iPxX = vLedPositions[0][0];
	const iPxY = vLedPositions[0][1];

	if (shutdown) {
		mxPxColor = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		mxPxColor = hexToRgb(forcedColor);
	} else {
		mxPxColor = leds.color(iPxX, iPxY);
	}

	packet[0] = 0xcb;
	packet[1] = 0x03;
	packet[2] = 0x1c;
	packet[3] = mxPxColor[0];
	packet[4] = 0x16;
	packet[5] = mxPxColor[1];
	packet[6] = 0x17;
	packet[7] = mxPxColor[2];
	hid.write(packet, 16);
}

export function init(): void {}

export function render(): void {
	sendColor();
	hid.pause(1);
}

export function shutdown() {
	sendColor(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3 && endpoint.usage === 0x0001 && endpoint.usage_page === 0xffc5;
}
