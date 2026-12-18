import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-st100-headset-stand',
	name: 'Corsair ST100 HeadSet Stand',
	vendor: 'corsair',
	kind: 'headset',
	usb: [{ vid: 0x1b1c, pid: 0x0a34 }],
	grid: [8, 8],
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

export function init(): void {
	var packet: any[] = [];
	packet[0x00] = 0x0e;
	packet[0x01] = 0x01;
	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x0e;
	packet[0x01] = 0x05;
	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x07;
	packet[0x02] = 0x04;
	packet[0x03] = 0x02;
	hid.write(packet, 65);
}

export function shutdown() {
	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x07;
	packet[0x02] = 0x22;
	packet[0x03] = 0x14;
	packet[0x04] = 0x00;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		leds.color(iPxX, iPxY);
		packet[0x05 + iIdx * 3] = 255;
		packet[0x06 + iIdx * 3] = 0;
		packet[0x07 + iIdx * 3] = 0;
	}

	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x07;
	packet[0x02] = 0x04;
	packet[0x03] = 0x01;
	hid.write(packet, 65);
}

const vKeyNames = [
	'Base Led 1',
	'Base Led 2',
	'Base Led 3',
	'Base Led 4',
	'Logo',
	'Base Led 5',
	'Base Led 6',
	'Base Led 7',
	'Base Led 8',
];

var vKeyPositions = [
	[6, 0],
	[7, 2],
	[7, 5],
	[7, 7],
	[5, 5],
	[5, 7],
	[0, 7],
	[0, 4],
	[0, 0],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function render(): void {
	sendColors();
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x07;
	packet[0x02] = 0x22;
	packet[0x03] = 0x14;
	packet[0x04] = 0x00;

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

		packet[0x05 + iIdx * 3] = mxPxColor[0];
		packet[0x06 + iIdx * 3] = mxPxColor[1];
		packet[0x07 + iIdx * 3] = mxPxColor[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
