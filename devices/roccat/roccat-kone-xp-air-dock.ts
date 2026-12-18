import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-kone-xp-air-dock',
	name: 'Roccat Kone XP Air Dock',
	vendor: 'roccat',
	kind: 'mouse',
	usb: [{ vid: 0x1e7d, pid: 0x2cb8 }],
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

const vLedNames = ['Front Left', 'Back Left', 'Back Right', 'Front Right'];
const vLedPositions = [
	[0, 0],
	[0, 1],
	[1, 1],
	[1, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.sendReport(
		[
			0x02, 0x00, 0x09, 0x12, 0xfa, 0x00, 0xff, 0x00, 0x00, 0xff, 0x09, 0x12, 0xfa, 0x00, 0xff, 0x7d, 0x00, 0xff, 0x09,
			0x12, 0xfa, 0x00, 0xff, 0xff, 0x00, 0xff, 0x09, 0x12, 0xfa, 0x00, 0x7d, 0xff, 0x00, 0xff, 0x00, 0x00, 0x01, 0xff,
			0x00,
		],
		39,
	);
	hid.sendReport([0x01, 0xff, 0xff], 5);
}

export function render(): void {
	sendZone();
}

export function shutdown() {
	sendZone(true);
}

function sendZone(shutdown = false) {
	const packet = [0x03];

	for (let iIdx = 0; iIdx < 4; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}
		const ledIdx = iIdx * 4 + 1;
		packet[ledIdx] = col[0];
		packet[ledIdx + 1] = col[1];
		packet[ledIdx + 2] = col[2];
		packet[ledIdx + 3] = 0xff;
	}

	hid.sendReport(packet, 17);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage === 0x0001;
}
