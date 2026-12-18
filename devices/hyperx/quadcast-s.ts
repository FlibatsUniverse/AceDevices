import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/quadcast-s',
	name: 'HyperX QuadCast S',
	vendor: 'hyperx',
	kind: 'microphone',
	usb: [
		{ vid: 0x0951, pid: 0x171f },
		{ vid: 0x03f0, pid: 0x028c },
		{ vid: 0x03f0, pid: 0x0294 },
		{ vid: 0x03f0, pid: 0x048c },
		{ vid: 0x03f0, pid: 0x068c },
		{ vid: 0x03f0, pid: 0x0d8b },
		{ vid: 0x03f0, pid: 0x0f8b },
	],
	grid: [3, 3],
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
	[1, 0],
	[1, 2],
];

const vKeymap = [0, 1];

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

	const red = [168];
	const green = [168];
	const blue = [168];

	for (let iIdx = 0; iIdx < vKeymap.length; iIdx++) {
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

		red[vKeymap[iIdx]] = color[0];
		green[vKeymap[iIdx]] = color[1];
		blue[vKeymap[iIdx]] = color[2];
	}

	const packet = [0x00];

	let TotalkeyCount = 2;
	let sentKeys = 0;

	while (TotalkeyCount > 0) {
		const keys = TotalkeyCount >= 16 ? 16 : TotalkeyCount;

		for (let idx = 0; idx < keys; idx++) {
			packet[idx * 4 + 1] = 0x81;
			packet[idx * 4 + 2] = red[sentKeys];
			packet[idx * 4 + 3] = green[sentKeys];
			packet[idx * 4 + 4] = blue[sentKeys];
			TotalkeyCount--;
			sentKeys++;
		}

		hid.sendReport(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
