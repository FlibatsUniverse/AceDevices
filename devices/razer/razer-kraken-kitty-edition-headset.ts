import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-kraken-kitty-edition-headset',
	name: 'Razer Kraken Kitty Edition',
	vendor: 'razer',
	kind: 'headset',
	usb: [{ vid: 0x1532, pid: 0x0f19 }],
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
const vLedNames = ['Left Can', 'Right Can', 'Left Ear', 'Right Ear'];

const vLedPositions = [
	[1, 4],
	[3, 4],
	[1, 1],
	[3, 1],
];
export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

function SendPacket(idx?: any, shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x11;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[11] = idx;
	packet[13] = 0x03;

	for (let iIdx = 0; iIdx < 4; iIdx++) {
		var color;
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}
		const iLedIdx = iIdx * 3 + 14;
		packet[iLedIdx] = color[0];
		packet[iLedIdx + 1] = color[1];
		packet[iLedIdx + 2] = color[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
	hid.pause(1);
}

export function render(): void {
	SendPacket(0);
}

export function shutdown() {
	SendPacket(0, true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
