import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/duocast',
	name: 'HyperX DuoCast',
	vendor: 'hyperx',
	kind: 'microphone',
	usb: [{ vid: 0x03f0, pid: 0x098c }],
	grid: [3, 2],
	conflicts: ['NGenuity2.exe'],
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

const vLedNames = ['Top Ring', 'Bottom Ring'];

const vLedPositions = [
	[0, 0],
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
	sendColor();
}

export function shutdown() {
	sendColor(true);
}

function StartPacket() {
	hid.sendReport([0x00, 0x04, 0xf2], 65);
}

function sendColor(shutdown = false) {
	StartPacket();

	const packet = [0x00];

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const idx = iIdx * 4;

		packet[idx + 1] = 0x81;
		packet[idx + 2] = color[0];
		packet[idx + 3] = color[1];
		packet[idx + 4] = color[2];
	}

	hid.sendReport(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
