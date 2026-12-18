import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-thuderbolt-dock',
	name: 'Razer Thunderbolt Dock',
	vendor: 'razer',
	kind: 'other',
	usb: [{ vid: 0x1532, pid: 0x0f21 }],
	grid: [8, 3],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '009bde',
		},
		{
			property: 'LightingMode',
			label: 'Lighting Mode',
			type: 'combobox',
			values: ['Canvas', 'Forced'],
			default: 'Canvas',
		},
		{
			property: 'forcedColor',
			label: 'Forced Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '009bde',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

const vLedNames = [
	'Led 1',
	'Led 2',
	'Led 3',
	'Led 4',
	'Led 5',
	'Led 6',
	'Led 7',
	'Led 8',
	'Led 9',
	'Led 10',
	'Led 11',
	'Led 12',
];

const vLedPositions = [
	[0, 0],
	[7, 0],
	[0, 1],
	[7, 1],
	[0, 2],
	[1, 2],
	[2, 2],
	[3, 2],
	[4, 2],
	[5, 2],
	[6, 2],
	[7, 2],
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
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[2] = 0x1f;
	packet[6] = 0x29;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[13] = 0x0b;

	for (let idx = 0; idx < vLedPositions.length; idx++) {
		const iPxX = vLedPositions[idx][0];
		const iPxY = vLedPositions[idx][1];
		var color;

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iIdx = idx * 3 + 14;
		packet[iIdx] = color[0];
		packet[iIdx + 1] = color[1];
		packet[iIdx + 2] = color[2];
	}

	packet[89] = razerCrc(packet);
	hid.sendReport(packet, 91);
}

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 0 &&
		endpoint.usage === 0x0001 &&
		endpoint.usage_page === 0x000c &&
		endpoint.collection === 0x0000
	);
}
