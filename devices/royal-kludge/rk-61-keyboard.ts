import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'royal-kludge/rk-61-keyboard',
	name: 'Royal Kludge RK61',
	vendor: 'royal-kludge',
	kind: 'keyboard',
	usb: [
		{ vid: 0x258a, pid: 0x0055 },
		{ vid: 0x258a, pid: 0x007a },
		{ vid: 0x258a, pid: 0x0060 },
		{ vid: 0x258a, pid: 0x004a },
	],
	grid: [14, 6],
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

const vKeyNames = [
	'Esc',
	'1',
	'2',
	'3',
	'4',
	'5',
	'6',
	'7',
	'8',
	'9',
	'0',
	'-_',
	'=+',
	'Backspace',
	'Tab',
	'Q',
	'W',
	'E',
	'R',
	'T',
	'Y',
	'U',
	'I',
	'O',
	'P',
	'[',
	']',
	'\\',
	'CapsLock',
	'A',
	'S',
	'D',
	'F',
	'G',
	'H',
	'J',
	'K',
	'L',
	';',
	"'",
	'Enter',
	'Left Shift',
	'Z',
	'X',
	'C',
	'V',
	'B',
	'N',
	'M',
	',',
	'.',
	'/',
	'Right Shift',
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'Space',
	'Right Alt',
	'Menu',
	'Right Ctrl',
	'Fn',
];

const vKeys = [
	4, 22, 40, 58, 76, 94, 112, 130, 148, 166, 184, 202, 220, 238, 7, 25, 43, 61, 79, 97, 115, 133, 151, 169, 187, 205,
	223, 241, 10, 28, 46, 64, 82, 100, 118, 136, 154, 172, 190, 208, 244, 13, 31, 49, 67, 85, 103, 121, 139, 157, 175,
	193, 247, 16, 34, 52, 106, 160, 178, 196, 250,
];

const vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[0, 1],
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[5, 1],
	[6, 1],
	[7, 1],
	[8, 1],
	[9, 1],
	[10, 1],
	[11, 1],
	[12, 1],
	[13, 1],
	[0, 2],
	[1, 2],
	[2, 2],
	[3, 2],
	[4, 2],
	[5, 2],
	[6, 2],
	[7, 2],
	[8, 2],
	[9, 2],
	[10, 2],
	[11, 2],
	[13, 2],
	[0, 3],
	[1, 3],
	[2, 3],
	[3, 3],
	[4, 3],
	[5, 3],
	[6, 3],
	[7, 3],
	[8, 3],
	[9, 3],
	[10, 3],
	[13, 3],
	[0, 4],
	[1, 4],
	[2, 4],
	[5, 4],
	[8, 4],
	[9, 4],
	[10, 4],
	[13, 4],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {}

export function render(): void {
	sendColors();
	sendZonefake(6);
	sendZonefake(7);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
	}
}

function sendZonefake(zone?: any) {
	const packet: any[] = [];
	packet[0x00] = 0x0a;
	packet[0x01] = 0x07;
	packet[0x02] = zone;

	hid.sendReport(packet, 65);
}

function sendInitalPacket(data?: any) {
	let packet: any[] = [];

	packet[0x00] = 0x0a;
	packet[0x01] = 0x07;
	packet[0x02] = 0x01;
	packet[0x03] = 0x06;

	packet = packet.concat(data);

	hid.sendReport(packet, 65);
}

function StreamPacket(zone?: any, data?: any) {
	let packet: any[] = [];

	packet[0x00] = 0x0a;
	packet[0x01] = 0x07;
	packet[0x02] = zone;
	packet = packet.concat(data);

	hid.sendReport(packet, 65);
	hid.pause(1);
}

function sendColors(overrideColor?: any) {
	const RGBData = new Array(425).fill(0);

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		var col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		RGBData[vKeys[iIdx]] = col[1];
		RGBData[vKeys[iIdx] + 1] = col[0];
		RGBData[vKeys[iIdx] + 2] = col[2];
	}

	sendInitalPacket(RGBData.splice(0, 61));
	StreamPacket(2, RGBData.splice(0, 62));
	StreamPacket(3, RGBData.splice(0, 62));
	StreamPacket(4, RGBData.splice(0, 62));
	StreamPacket(5, RGBData.splice(0, 62));
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 1 &&
		endpoint.usage === 0x0001 &&
		endpoint.usage_page === 0xff00 &&
		endpoint.collection === 0x0005
	);
}
