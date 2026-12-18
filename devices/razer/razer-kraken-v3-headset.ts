import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-kraken-v3-headset',
	name: 'Razer Kraken V3',
	vendor: 'razer',
	kind: 'headset',
	usb: [
		{ vid: 0x1532, pid: 0x0533 },
		{ vid: 0x1532, pid: 0x0537 },
		{ vid: 0x1532, pid: 0x0549 },
	],
	grid: [2, 2],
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

const vLedNames = ['Both Cans'];

const vLedPositions = [[0, 0]];
export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.write([0x40, 0x01, 0x00, 0x00, 0x08], 9);
}

export function render(): void {
	SendPacket();
}

export function shutdown() {
	SendPacket(true);
}

function SendPacket(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x40;
	packet[1] = 0x03;
	packet[2] = 0x00;

	let color;
	const iPxX = vLedPositions[0][0];
	const iPxY = vLedPositions[0][1];

	if (shutdown) {
		color = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iPxX, iPxY);
	}

	packet[3] = color[0];
	packet[4] = color[1];
	packet[5] = color[2];

	hid.write(packet, 9);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3 && endpoint.usage === 0x0001 && endpoint.usage_page === 0x000c;
}
