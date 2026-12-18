import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'alienware/alienware-15-r3-laptop',
	name: 'Alienware 15 R3',
	vendor: 'alienware',
	kind: 'laptop',
	usb: [{ vid: 0x187c, pid: 0x0530 }],
	grid: [7, 5],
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

const vLedNames = [
	'Keyboard Zone 4',
	'Keyboard Zone 3',
	'Keyboard Zone 2',
	'Keyboard Zone 1',
	'Alien Logo',
	'Alienware Logo',
	'Trackpad',
	'Power Button',
	'Bottom Left Bar',
	'Bottom Right Bar',
	'Top Left Bar',
	'Top Right Bar',
	'Macro Keys',
];

const vLedPositions = [
	[5, 2],
	[4, 2],
	[3, 2],
	[2, 2],
	[3, 0],
	[3, 1],
	[3, 1],
	[3, 3],
	[0, 3],
	[6, 3],
	[0, 0],
	[6, 0],
	[1, 2],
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
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendColors(shutdownColor);
	}
}

function sendColors(overrideColor?: any) {
	hid.write([0x02, 0x07, 0x04], 12);
	hid.pause(1);

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var mxPxColor;

		if (overrideColor) {
			mxPxColor = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		const packet = [
			0x02,
			0x03,
			iIdx + 1,
			(zones[iIdx] & 0xff0000) >> 16,
			(zones[iIdx] & 0xff00) >> 8,
			zones[iIdx] & 0xff,
			mxPxColor[0],
			mxPxColor[1],
			mxPxColor[2],
		];
		hid.write(packet, 12);
		hid.write([0x02, 0x04], 12);
	}

	hid.write([0x02, 0x05], 12);
}

const zones = [
	0x000001, 0x000002, 0x000004, 0x000008, 0x000020, 0x000040, 0x000080, 0x000100, 0x000400, 0x000800, 0x001000,
	0x002000, 0x004000,
];

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
