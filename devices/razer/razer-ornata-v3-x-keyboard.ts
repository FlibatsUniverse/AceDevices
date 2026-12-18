import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-ornata-v3-x-keyboard',
	name: 'Razer Ornata V3 X',
	vendor: 'razer',
	kind: 'keyboard',
	usb: [
		{ vid: 0x1532, pid: 0x0294 },
		{ vid: 0x1532, pid: 0x02a2 },
	],
	grid: [3, 3],
	conflicts: [],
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
			default: '#009bde',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

const vLedNames = ['Keyboard'];

const vLedPositions = [[1, 1]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.sendReport([0x00, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x06, 0x0f, 0x02, 0x00, 0x00, 0x08, 0x00, 0x01], 91);
}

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
	packet[6] = 0x08;
	packet[7] = 0x0f;
	packet[8] = 0x03;

	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];

	let color;

	if (overrideColor) {
		color = hexToRgb(overrideColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iX, iY);
	}

	packet[14] = color[0];
	packet[15] = color[1];
	packet[16] = color[2];

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 2 &&
		endpoint.usage === 0x0002 &&
		endpoint.usage_page === 0x0001 &&
		endpoint.collection === 0x0000
	);
}
