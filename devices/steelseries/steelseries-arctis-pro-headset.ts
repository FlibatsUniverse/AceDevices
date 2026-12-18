import { writeHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-arctis-pro-headset',
	name: 'SteelSeries Arctis Pro',
	vendor: 'steelseries',
	kind: 'headset',
	usb: [{ vid: 0x1038, pid: 0x1252 }],
	grid: [3, 2],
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
		{
			property: 'NoiseCancelling',
			group: '',
			label: 'Noise Canceling',
			type: 'combobox',
			values: ['None', 'Low', 'Medium', 'High'],
			default: 'None',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let NoiseCancelling: any;

const vLedNames = ['Left Can', 'Right Can', 'Mic Led', 'Muted Mic Led'];

const vLedPositions = [
	[0, 0],
	[2, 0],
	[2, 0],
	[1, 1],
];

const vKeymap = [0, 2, 3, 1];

export function init(): void {}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function shutdown() {
	sendColors(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 5;
}

const NoiseCancellingDict = {
	None: 'FF 7F',
	Low: 'FF 4F',
	Medium: '00 20',
	High: '00 00',
};
let SavedNoiseCancellingLevel;

function setNoiseCancelling() {
	if (SavedNoiseCancellingLevel != NoiseCancelling) {
		SavedNoiseCancellingLevel = NoiseCancelling;
		writeHex(`04 40 06 10 F6 60 09 2C 01` + NoiseCancellingDict[NoiseCancelling], 39);
		writeHex('04 40 01 11 54 9B', 39);
		writeHex('06 8A 42 00 20 05', 37);
		writeHex('06 81 43 01 23', 37);
	}
}

export function render(): void {
	setNoiseCancelling();
	sendColors();
}

function sendColors(shutdown = false) {
	for (let index = 0; index < vKeymap.length; index++) {
		const packet: any[] = [];
		writeHex('06 81 43 01 22', 37);

		writeHex('06 81 43 01 23', 37);

		packet[0x00] = 0x06;
		packet[0x01] = 0x8a;
		packet[0x02] = 0x42;
		packet[0x03] = 0x00;
		packet[0x04] = 0x20;
		packet[0x05] = 0x41;
		packet[0x06] = 0x00;

		const iPxX = vLedPositions[index][0];
		const iPxY = vLedPositions[index][1];
		var color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		packet[7] = color[0];
		packet[8] = color[1];
		packet[9] = color[2];

		packet[10] = 0xff;
		packet[11] = 0x32;
		packet[12] = 0xc8;
		packet[13] = 0xc8;

		hid.write(packet, 37);

		writeHex(`06 8A 42 00 20 41 08 ${index} 01`, 37);

		writeHex(`06 8A 42 00 20 60 ${index}`, 37);

		writeHex('06 8A 42 20 05', 37);
	}
}
