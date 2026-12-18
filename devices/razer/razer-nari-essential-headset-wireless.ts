import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-nari-essential-headset-wireless',
	name: 'Razer Nari Essential',
	vendor: 'razer',
	kind: 'headset',
	usb: [{ vid: 0x1532, pid: 0x051e }],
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

export function init(): void {}

function SendPacket(shutdown = false) {
	const packet = [0xff, 0x0a, 0x00, 0xff, 0x04, 0x12, 0xf1, 0x05, 0x72];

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

	packet[9] = color[0];
	packet[10] = color[1];
	packet[11] = color[2];

	hid.sendReport(packet, 64);
	hid.pause(30);
	hid.pause(30);
}

export function render(): void {
	SendPacket();
}

export function shutdown() {
	SendPacket(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 5 && endpoint.usage === 0x0001 && endpoint.usage_page === 0xff00;
}
