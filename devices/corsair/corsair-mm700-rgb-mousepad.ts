import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-mm700-rgb-mousepad',
	name: 'Corsair MM700 RGB',
	vendor: 'corsair',
	kind: 'mousepad',
	usb: [
		{ vid: 0x1b1c, pid: 0x1b9b },
		{ vid: 0x1b1c, pid: 0x1bc9 },
	],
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
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

const vKeyNames = ['Left Zone', 'Right Zone', 'Logo Zone'];

const vKeyPositions = [
	[0, 0],
	[9, 2],
	[9, 0],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}
export function init(): void {
	hid.write([0x00, 0x08, 0x01, 0x03, 0x00, 0x02], 65);
	hid.write([0x00, 0x08, 0x01, 0x02, 0x00, 0xe8, 0x03], 65);
	hid.write([0x00, 0x08, 0x0d, 0x00, 0x01], 65);
}

export function render(): void {
	sendColors();
}

export function shutdown() {
	hid.write([0x00, 0x08, 0x01, 0x03, 0x00, 0x01], 65);
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 0x06;
	packet[0x03] = 0x00;
	packet[0x04] = 0x09;
	packet[0x05] = 0x00;
	packet[0x06] = 0x00;
	packet[0x07] = 0x00;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		var mxPxColor;

		if (shutdown) {
			mxPxColor = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		packet[iIdx + 8] = mxPxColor[0];
		packet[iIdx + 11] = mxPxColor[1];
		packet[iIdx + 14] = mxPxColor[2];
	}

	hid.write(packet, 65);
	hid.pause(2);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
