import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'amd/amd-wraith-prism',
	name: 'AMD Wraith Prism',
	vendor: 'amd',
	kind: 'cooler',
	usb: [{ vid: 0x2516, pid: 0x0051 }],
	grid: [5, 5],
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

const vZones = [5, 0, 6];

const vKeyNames = ['Logo', 'Ring', 'Fan'];
const vKeyPositions = [
	[0, 0],
	[1, 1],
	[2, 2],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	hid.write([0x00, 0x41, 0x80], 65);
	SendChannelSetup();
}

export function render(): void {
	sendColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
		hid.write([0x00, 0x41, 0x00], 65);
	} else {
		sendColors(shutdownColor);
		hid.write([0x00, 0x41, 0x00], 65);
	}
}

function sendColors(overrideColor?: any) {
	for (let iIdx = 0; iIdx < vZones.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		var col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		sendColorPacket(vZones[iIdx], col);
	}

	hid.write([0x00, 0x51, 0x28, 0x00, 0x00, 0xe0], 65);
}

const ColorPacket = [
	0x00, 0x51, 0x2c, 0x01, 0x00, 0x05, 0xff, 0x00, 0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00, 0xff, 0xff,
	0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff,
	0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff,
	0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff,
];

function sendColorPacket(zone?: any, data?: any) {
	ColorPacket[5] = zone;
	ColorPacket[11] = data[0];
	ColorPacket[12] = data[1];
	ColorPacket[13] = data[2];

	hid.write(ColorPacket, 65);
}

const ChannelPacket = [
	0x00, 0x51, 0xa0, 0x01, 0x00, 0x00, 0x03, 0x00, 0x00, 0x05, 0x06, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
	0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
];

function SendChannelSetup() {
	hid.write(ChannelPacket, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
