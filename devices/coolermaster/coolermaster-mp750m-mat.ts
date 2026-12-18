import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'coolermaster/coolermaster-mp750m-mat',
	name: 'Cooler Master MP750m Mouse Pad',
	vendor: 'coolermaster',
	kind: 'mousepad',
	usb: [{ vid: 0x2516, pid: 0x0105 }],
	grid: [3, 3],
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
const vLedPositions = [[1, 1]];

const vKeymap = [0];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	SendColors();
}

export function shutdown() {
	SendColors(true);
}

function SendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x01;
	packet[2] = 0x04;

	for (let iIdx = 0; iIdx < vKeymap.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var mxPxColor;

		if (shutdown) {
			mxPxColor = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		packet[3] = mxPxColor[0];
		packet[4] = mxPxColor[1];
		packet[5] = mxPxColor[2];
	}

	hid.write(packet, 65);
	hid.write([0x00, 0x06], 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
