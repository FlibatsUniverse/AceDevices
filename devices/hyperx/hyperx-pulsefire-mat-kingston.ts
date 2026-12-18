import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/hyperx-pulsefire-mat-kingston',
	name: 'HyperX PulseFire Mat',
	vendor: 'hyperx',
	kind: 'mousepad',
	usb: [{ vid: 0x0951, pid: 0x1741 }],
	grid: [16, 7],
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

const vLedNames = ['Bottom Left', 'Top Right'];

const vLedPositions = [
	[0, 6],
	[15, 0],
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

export function shutdown() {
	sendColors(true);
}

function StartPacket() {
	hid.sendReport([0x00, 0x04, 0xf2, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x02], 65);
}

function sendColors(shutdown = false) {
	StartPacket();

	const packet: any[] = [];
	packet[0] = 0x00;

	for (let idx = 0; idx < vLedPositions.length; idx++) {
		const iPxX = vLedPositions[idx][0];
		const iPxY = vLedPositions[idx][1];
		var color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		packet[idx * 4 + 1] = 0x81;
		packet[idx * 4 + 2] = color[0];
		packet[idx * 4 + 3] = color[1];
		packet[idx * 4 + 4] = color[2];
	}

	hid.sendReport(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1 && endpoint.usage === 0xff00 && endpoint.usage_page === 0xff90;
}
