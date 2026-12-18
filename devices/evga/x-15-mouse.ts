import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'evga/x-15-mouse',
	name: 'EVGA X15 Mouse',
	vendor: 'evga',
	kind: 'mouse',
	usb: [{ vid: 0x3842, pid: 0x2415 }],
	grid: [4, 4],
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

const vLedNames = ['Front Left', 'Front Right', 'Scroll Wheel', 'Logo'];
const vLedPositions = [
	[1, 0],
	[3, 0],
	[2, 1],
	[2, 3],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	sendZone(1);
	sendZone(2);
	Apply(1);
	Apply(2);
}

function sendZone(zone?: any, shutdown = false) {
	const packet = [0x07, 0xea, zone, 0x02];

	for (let iIdx = 0; iIdx < 4; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode == 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iLedIdx = 4 + iIdx * 4;
		packet[iLedIdx] = 0xff;
		packet[iLedIdx + 1] = color[0];
		packet[iLedIdx + 2] = color[1];
		packet[iLedIdx + 3] = color[2];
	}

	packet[20] = 0x01;
	packet[21] = 0x01;
	packet[22] = 0x01;
	packet[23] = 0x01;

	hid.sendReport(packet, 40);
	hid.getReport(packet, 40);
}

function Apply(zone?: any) {
	const packet = [0x07, 0xea, zone, 0x01, 0x01, 0x01, 0x01, 0x01];
	hid.sendReport(packet, 40);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1 && endpoint.usage === 0x004b && endpoint.usage_page === 0x0008;
}
