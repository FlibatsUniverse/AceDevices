import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-cynosa-lite-keyboard',
	name: 'Razer Cynosa Lite',
	vendor: 'razer',
	kind: 'keyboard',
	usb: [{ vid: 0x1532, pid: 0x023f }],
	grid: [1, 1],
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
const vLedNames = ['Led'];

const vLedPositions = [[0, 0]];
export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

function SendPacket(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x08;
	packet[7] = 0x0f;
	packet[8] = 0x03;

	for (let iIdx = 0; iIdx < 1; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		packet[14] = color[0];
		packet[15] = color[1];
		packet[16] = color[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
	hid.pause(1);
}

export function render(): void {
	SendPacket();
}

export function shutdown() {
	SendPacket(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2 && endpoint.usage === 0x0002;
}
