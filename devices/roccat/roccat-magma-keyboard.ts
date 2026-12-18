import { sendReportHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-magma-keyboard',
	name: 'Roccat Magma',
	vendor: 'roccat',
	kind: 'keyboard',
	usb: [{ vid: 0x1e7d, pid: 0x3124 }],
	grid: [10, 2],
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

export function init(): void {
	hid.setEndpoint(1, 1, 0xff01, 5);
	sendReportHex('0d 10 00 00 02 0f 45', 16);
	sendReportHex('05 04 00 05', 4);
	sendReportHex('07 0b 00 00 00 0b 0a 00 00 27 00', 11);
	sendReportHex(
		'0c 55 00 00 00 1e 0c 00 00 1f 0c 00 00 20 0c 00 00 21 0c 00 00 22 0c 00 00 14 0c 00 00 1a 0c 00 00 08 0c 00 00 15 0c 00 00 17 0c 00 00 04 0c 00 00 16 0c 00 00 07 0c 00 00 09 0c 00 00 0a 0c 00 00 1d 0c 00 00 1b 0c 00 00 06 0c 00 00 19 0c 00 00 05 0c e3 02',
		85,
	);
	sendReportHex(
		'0a 9d 00 00 00 3a 0c 00 00 3b 0c 00 00 3c 0c 00 00 3d 0c 00 00 3e 0c 00 00 3f 0c 00 00 40 0c 00 00 41 0c 00 00 42 0c 00 00 43 0c 00 00 44 0c 00 00 45 0c 00 00 46 0c 00 00 47 0c 00 00 48 0c 00 00 52 0c 00 00 50 0c 00 00 51 0c 00 00 4f 0c 00 00 3a 0c 00 00 3b 0c 00 00 3c 0c 00 00 3d 0c 00 00 08 03 00 00 07 03 00 00 40 0c 00 00 06 03 00 00 02 03 00 00 05 03 00 00 04 03 00 00 03 03 00 00 46 0c 00 00 0b 08 00 00 48 0c 00 00 09 08 00 00 50 0c 00 00 0a 08 00 00 4f 0c d1 09',
		157,
	);
	sendReportHex(
		'06 96 00 01 90 62 1a 26 2c 00 00 91 00 5d e5 00 e0 00 00 24 47 00 00 59 e1 e6 42 1f 57 5c 58 00 55 23 4a 4d 61 00 32 63 00 56 4b 22 12 40 04 34 37 65 41 00 60 44 16 00 54 21 49 00 18 1c 07 0b 10 11 50 00 31 2a 89 5a 28 45 00 20 39 00 0e 64 1b 8a 3a 46 13 2f 33 00 5b 38 2d 27 00 5e 00 00 00 00 25 4f 0c 30 00 3f 36 87 2e 52 15 17 09 0a 19 05 4e 00 08 3c 0f 3d 06 88 3b 43 14 2b 0d 29 1d 8b 35 3e 5f 85 e2 00 53 51 4c 00 48 00 00 00 f1 00 e4 1e 4c 1f',
		150,
	);
	sendReportHex('11 1a 00 09 06 45 00 00 00 ff 00 00 ff 00 00 00 ff 00 00 ff ff ff ff ff 77 08', 26);
	sendReportHex('0e 05 01 00 00', 5);
}

export function shutdown() {
	hid.setEndpoint(1, 1, 0xff01, 5);
	sendReportHex('0e 05 00 00 00', 5);
}

const vKeyNames = ['Zone1', 'Zone2', 'Zone3', 'Zone4', 'Zone5'];

const vKeyPositions = [
	[0, 0],
	[2, 0],
	[4, 0],
	[6, 0],
	[9, 0],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

function ColorZones() {
	hid.setEndpoint(3, 1, 0xff00, 0);

	let color;
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0xa1;
	packet[0x02] = 0x01;
	packet[0x03] = 0x40;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];

		if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}
		const mxPxColor = color;
		packet[0x04 + iIdx] = mxPxColor[0];
		packet[0x04 + iIdx + 5] = mxPxColor[1];
		packet[0x04 + iIdx + 10] = mxPxColor[2];
	}

	hid.write(packet, 65);
}

export function render(): void {
	ColorZones();
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1 || endpoint.interface === 3;
}
