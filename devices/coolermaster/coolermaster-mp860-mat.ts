import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'coolermaster/coolermaster-mp860-mat',
	name: 'Cooler Master MP860 Mouse Pad',
	vendor: 'coolermaster',
	kind: 'mousepad',
	usb: [{ vid: 0x2516, pid: 0x006d }],
	grid: [6, 6],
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

const vLedNames = [
	'Led 1',
	'Led 2',
	'Led 3',
	'Led 4',
	'Led 5',
	'Led 6',
	'Led 7',
	'Led 8',
	'Led 9',
	'Led 10',
	'Led 11',
	'Led 12',
	'Led 13',
	'Led 14',
	'Led 15',
	'Led 16',
	'Led 17',
	'Led 18',
	'Led 19',
];
const vLedPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[0, 1],
	[5, 1],
	[0, 2],
	[5, 2],
	[0, 3],
	[5, 3],
	[0, 4],
	[5, 4],
	[0, 5],
	[1, 5],
	[2, 5],
	[3, 5],
	[4, 5],
	[5, 5],
];

const vKeymap = [23, 24, 25, 27, 0, 22, 1, 21, 2, 20, 3, 15, 8, 14, 13, 12, 11, 10, 9];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	SendColors();
}

export function shutdown() {
	SendColors(true);
}

function SendColors(shutdown = false) {
	const RGBData = new Array(50).fill(0);
	let TotalLedCount = 0;

	for (let iIdx = 0; iIdx < vKeymap.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var mxPxColor;

		if (shutdown) {
			mxPxColor = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			mxPxColor = hexToRgb(forcedColor);
		} else {
			mxPxColor = leds.color(iPxX, iPxY);
		}

		RGBData[vKeymap[iIdx] * 3] = mxPxColor[0];
		RGBData[vKeymap[iIdx] * 3 + 1] = mxPxColor[1];
		RGBData[vKeymap[iIdx] * 3 + 2] = mxPxColor[2];
		TotalLedCount++;
	}
	let packetCount = 0;
	let ledsSent = 0;
	TotalLedCount = 30;
	hid.write([0x00, 0x41, 0x80], 65);

	while (packetCount < 6) {
		const ledsToSend = TotalLedCount >= 12 ? 12 : TotalLedCount;
		TotalLedCount -= ledsToSend;

		let packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0x51;
		packet[2] = 0xa8;
		packet[3] = packetCount;
		packet[4] = 0x00;
		packet = packet.concat(RGBData.splice(0, ledsToSend * 3));

		hid.write(packet, 65);

		ledsSent += ledsToSend;
		packetCount += 2;
	}

	hid.write([0x00, 0x51, 0x28, 0x00, 0x00, 0xb0], 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
