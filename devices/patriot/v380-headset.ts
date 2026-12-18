import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'patriot/v380-headset',
	name: 'Patriot Viper V380 Headset',
	vendor: 'patriot',
	kind: 'headset',
	usb: [{ vid: 0x260d, pid: 0x2002 }],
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

const vLedNames = ['Main Zone'];
const vLedPositions = [[0, 0]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.write([0xff, 0x02, 0x00, 0x00, 0x01, 0x00, 0x01], 16);
	hid.write([0xff, 0x03, 0x01, 0x01, 0x00, 0x0a, 0x00], 16);
	hid.write([0xff, 0x04, 0x00, 0x00, 0xff, 0x00, 0xff], 16);
	hid.write([0xff, 0x01], 16);
}

export function render(): void {
	hid.write([0xff, 0x03, 0x01, 0x01, 0x00, 0x0a, 0x00], 16);
	sendColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		hid.write([0xff, 0x03, 0x01, 0x01, 0x00, 0x0a, 0x00], 16);
		sendColors('#000000');
	} else {
		hid.write([0xff, 0x03, 0x01, 0x01, 0x00, 0x0a, 0x00], 16);
		sendColors(shutdownColor);
	}
}

function sendColors(overrideColor?: any) {
	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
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
		const packet = [0xff, 0x04, 0x00, 0x00, col[1], col[2], col[0]];
		hid.write(packet, 16);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3 && endpoint.usage === 0x0001;
}
