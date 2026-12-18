import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'speedlink/speedlink-orios-rgb-gaming-mousepad',
	name: 'Speedlink ORIOS RGB Gaming Mousepad',
	vendor: 'speedlink',
	kind: 'mousepad',
	usb: [{ vid: 0x0c45, pid: 0x763d }],
	grid: [4, 3],
	conflicts: ['ORIOS.exe'],
	controls: [
		{
			property: 'shutdownColor',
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

const vLedNames = ['Led 1', 'Led 2', 'Led 3', 'Led 4', 'Led 5', 'Led 6', 'Led 7', 'Led 8', 'Led 9', 'Led 10'];

const vLedPositions = [
	[1, 0],
	[0, 0],
	[0, 1],
	[0, 2],
	[1, 2],
	[2, 2],
	[3, 2],
	[3, 1],
	[3, 0],
	[2, 0],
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
	hid.pause(1);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendColors(shutdownColor);
	}
}

function sendColors(overrideColor?: any) {
	let color;
	const packet = [0x04, 0x00, 0x00, 0x12, 0x21];

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}
		const mxPxColor = color;
		packet[8 + iIdx * 3] = mxPxColor[0];
		packet[8 + iIdx * 3 + 2] = mxPxColor[2];
		packet[8 + iIdx * 3 + 4] = mxPxColor[1];
	}

	hid.write([0x04, 0x01, 0x00, 0x01], 64);
	hid.write(packet, 64);
	hid.write([0x04, 0x02, 0x00, 0x02], 64);
}

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 1 && endpoint.usage === 0x0092 && endpoint.usage_page === 0xff1c && endpoint.collection === 4
	);
}
