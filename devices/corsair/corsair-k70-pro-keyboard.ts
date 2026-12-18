import { ModernCorsairProtocol } from '../../lib/corsair-modern';

import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-k70-pro-keyboard',
	name: 'Corsair K70 Pro',
	vendor: 'corsair',
	kind: 'keyboard',
	usb: [
		{ vid: 0x1b1c, pid: 0x1bc4 },
		{ vid: 0x1b1c, pid: 0x1bb3 },
		{ vid: 0x1b1c, pid: 0x1bd4 },
		{ vid: 0x1b1c, pid: 0x1bc6 },
	],
	grid: [22, 7],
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

export function ledNames() {
	return vKeyNames;
}
export function ledPositions() {
	return vKeyPositions;
}
export function match(endpoint: HidEndpoint) {
	return (
		(endpoint.interface === 1 && endpoint.usage === 0x0001 && endpoint.usage_page === 0xff42) ||
		(endpoint.interface === 2 && endpoint.usage === 0x0002 && endpoint.usage_page === 0xff42)
	);
}

const vKeys = [
	124, 109, 110, 133, 134, 98, 37, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 119, 122, 120, 121, 49,
	26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 41, 42, 38, 69, 70, 71, 79, 80, 81, 82, 39, 16, 22, 4, 17, 19, 24, 20, 8, 14,
	15, 43, 44, 45, 72, 73, 74, 91, 92, 93, 83, 53, 0, 18, 3, 5, 6, 7, 9, 10, 11, 47, 48, 36, 88, 89, 90, 102, 25, 23, 2,
	21, 1, 13, 12, 50, 51, 52, 106, 78, 85, 86, 87, 84, 101, 104, 103, 136, 40, 137, 107, 118, 97, 105, 76, 77, 75, 94,
	95,

	96, 46,
];

var vKeyNames = [
	'Profile',
	'Brightness',
	'Lock',
	'LeftLogo',
	'RightLogo',
	'VOLUME_MUTE',
	'Esc',
	'F1',
	'F2',
	'F3',
	'F4',
	'F5',
	'F6',
	'F7',
	'F8',
	'F9',
	'F10',
	'F11',
	'F12',
	'Print Screen',
	'Scroll Lock',
	'Pause Break',
	'MediaStop',
	'MediaRewind',
	'MediaPlayPause',
	'MediaFastForward',
	'`',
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
	'Insert',
	'Home',
	'Page Up',
	'NumLock',
	'Num /',
	'Num *',
	'Num -',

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
	'Del',
	'End',
	'Page Down',
	'Num 7',
	'Num 8',
	'Num 9',
	'Num +',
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
	'Num 4',
	'Num 5',
	'Num 6',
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
	'Up Arrow',
	'Num 1',
	'Num 2',
	'Num 3',
	'Num Enter',
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'SpaceBar Left',
	'Space',
	'SpaceBar Right',
	'Right Alt',
	'Fn',
	'Menu',
	'Right Ctrl',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',
	'Num 0',
	'Num .',
	'ISO #',
	'ISO <',
];

var vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[8, 0],
	[8, 0],
	[19, 0],
	[0, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[5, 1],
	[6, 1],
	[7, 1],
	[8, 1],
	[9, 1],
	[11, 1],
	[12, 1],
	[13, 1],
	[14, 1],
	[15, 1],
	[16, 1],
	[17, 1],
	[18, 1],
	[19, 1],
	[20, 1],
	[21, 1],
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
	[12, 2],
	[13, 2],
	[15, 2],
	[16, 2],
	[17, 2],
	[18, 2],
	[19, 2],
	[20, 2],
	[21, 2],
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
	[11, 3],
	[12, 3],
	[14, 3],
	[15, 3],
	[16, 3],
	[17, 3],
	[18, 3],
	[19, 3],
	[20, 3],
	[21, 3],
	[0, 4],
	[1, 4],
	[2, 4],
	[3, 4],
	[4, 4],
	[5, 4],
	[6, 4],
	[7, 4],
	[8, 4],
	[9, 4],
	[10, 4],
	[11, 4],
	[13, 4],
	[18, 4],
	[19, 4],
	[20, 4],
	[0, 5],
	[1, 5],
	[2, 5],
	[3, 5],
	[4, 5],
	[5, 5],
	[6, 5],
	[7, 5],
	[8, 5],
	[9, 5],
	[10, 5],
	[12, 5],
	[16, 5],
	[18, 5],
	[19, 5],
	[20, 5],
	[21, 5],
	[0, 6],
	[1, 6],
	[2, 6],
	[6, 6],
	[7, 6],
	[8, 6],
	[11, 6],
	[12, 6],
	[13, 6],
	[14, 6],
	[15, 6],
	[16, 6],
	[17, 6],
	[18, 6],
	[20, 6],

	[13, 3],
	[2, 5],
];

const options = {
	ReportCounts: false,
	IsLightingController: true,
	developmentFirmwareVersion: '1.2.18',
};

export function init(): void {
	log('Initializing Device...');
	hid.setEndpoint(0x01, 0x01, 0xff42);

	Corsair.SetMode('Software');
	setMacroKeys();

	Corsair.OpenHandle('Lighting', Corsair.Endpoints.LightingController);

	log(`Vid: ${Corsair.FetchProperty('Vendor Id').toString(16)}`);
	log(`Pid: ${Corsair.FetchProperty('Product Id').toString(16)}`);

	log(`HW Layout: ${Corsair.Layouts[Corsair.FetchProperty('HW Layout')]}`);
	log(`Polling Rate: ${Corsair.PollingRates[Corsair.FetchProperty('Polling Rate')]}`);

	Corsair.FetchFirmware();

	Corsair.SetHWBrightness(1000);
}

export function render(): void {
	UpdateRGB();
}

export function shutdown() {
	Corsair.SetMode('Hardware');
}

function setMacroKeys() {
	let packet: any[] = [];
	packet[1] = Corsair.ConnectionType;
	packet[2] = Corsair.CommandIds.closeHandle;
	packet[3] = 0x01;

	hid.write(packet, Corsair.GetBufferSize());
	hid.read(packet, Corsair.GetBufferSize());

	packet = [];
	packet[1] = Corsair.ConnectionType;
	packet[2] = Corsair.CommandIds.openEndpoint;
	packet[4] = 0x02;

	hid.write(packet, Corsair.GetBufferSize());
	hid.read(packet, Corsair.GetBufferSize());
	packet = [];

	const macroFill = new Array(200).fill(1);
	packet[1] = Corsair.ConnectionType;
	packet[2] = Corsair.CommandIds.writeEndpoint;
	packet[3] = 0x00;
	packet[4] = 0x8a;
	packet[5] = 0x00;
	packet[6] = 0x00;
	packet[7] = 0x00;

	packet = packet.concat(macroFill);

	hid.write(packet, Corsair.GetBufferSize());
	hid.read(packet, Corsair.GetBufferSize());
	packet = [];
	packet[1] = Corsair.ConnectionType;
	packet[2] = Corsair.CommandIds.closeHandle;
	packet[3] = 0x01;

	hid.write(packet, Corsair.GetBufferSize());
	hid.read(packet, Corsair.GetBufferSize());
}

function UpdateRGB(shutdown = false) {
	const RGBData = GetColors(shutdown);
	Corsair.SendRGBData(RGBData);
}

function GetColors(shutdown = false) {
	const RGBData: any[] = [];

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		let col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		RGBData[(vKeys[iIdx] + 4) * 3] = col[0];
		RGBData[(vKeys[iIdx] + 4) * 3 + 1] = col[1];
		RGBData[(vKeys[iIdx] + 4) * 3 + 2] = col[2];
	}

	return RGBData;
}
const Corsair = new ModernCorsairProtocol(options);
