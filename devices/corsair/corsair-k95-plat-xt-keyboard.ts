import { decimalToHex } from '../../lib/binary';
import { ModernCorsairProtocol } from '../../lib/corsair-modern';

import { hexToRgbOrEmpty } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-k95-plat-xt-keyboard',
	name: 'Corsair K95 Plat XT',
	vendor: 'corsair',
	kind: 'keyboard',
	usb: [{ vid: 0x1b1c, pid: 0x1b89 }],
	grid: [25, 8],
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

export function ledNames() {
	return vKeyNames;
}
export function ledPositions() {
	return vKeyPositions;
}

export function match(endpoint: HidEndpoint) {
	return (
		(endpoint.interface === 1 && endpoint.usage === 0x001 && endpoint.usage_page === 0xff42) ||
		(endpoint.interface === 2 && endpoint.usage === 0x002 && endpoint.usage_page === 0xff42)
	);
}

const options = {
	developmentFirmwareVersion: '4.22.30',
	LedChannelSpacing: 156,
};

const vKeys = [
	137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155,

	128, 113, 114, 102, 131, 41, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 123, 126, 124, 125, 132, 53,
	30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 45, 46, 42, 73, 74, 75, 83, 84, 85, 86, 133, 43, 20, 26, 8, 21, 23, 28, 24,
	12, 18, 19, 47, 48, 49, 76, 77, 78, 95, 96, 97, 87, 134, 57, 4, 22, 7, 9, 10, 11, 13, 14, 15, 51, 52, 40, 92, 93, 94,
	135, 106, 29, 27, 6, 25, 5, 17, 16, 54, 55, 56, 110, 82, 89, 90, 91, 88, 136, 105, 108, 107, 44, 111, 112, 101, 109,
	80, 81, 79, 98, 99, 100, 50,
];

const vKeyPositions = [
	[0, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[16, 0],
	[17, 0],
	[18, 0],
	[19, 0],
	[20, 0],
	[21, 0],

	[4, 0],
	[5, 0],
	[6, 0],
	[18, 0],
	[0, 1],
	[1, 1],
	[3, 1],
	[4, 1],
	[5, 1],
	[6, 1],
	[7, 1],
	[8, 1],
	[9, 1],
	[10, 1],
	[12, 1],
	[13, 1],
	[14, 1],
	[15, 1],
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
	[14, 2],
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
	[13, 3],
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
	[12, 4],
	[14, 4],
	[18, 4],
	[19, 4],
	[20, 4],
	[0, 5],
	[1, 5],
	[3, 5],
	[4, 5],
	[5, 5],
	[6, 5],
	[7, 5],
	[8, 5],
	[9, 5],
	[10, 5],
	[11, 5],
	[12, 5],
	[14, 5],
	[16, 5],
	[18, 5],
	[19, 5],
	[20, 5],
	[21, 5],
	[0, 6],
	[1, 6],
	[2, 6],
	[3, 6],
	[7, 6],
	[11, 6],
	[12, 6],
	[13, 6],
	[14, 6],
	[15, 6],
	[16, 6],
	[17, 6],
	[18, 6],
	[20, 6],

	[2, 5],
	[13, 4],
];

const vKeyNames = [
	'lightBar1',
	'lightBar2',
	'lightBar3',
	'lightBar4',
	'lightBar5',
	'lightBar6',
	'lightBar7',
	'lightBar8',
	'lightBar9',
	'lightBar10',
	'lightBar11',
	'lightBar12',
	'lightBar13',
	'lightBar14',
	'lightBar15',
	'lightBar16',
	'lightBar17',
	'lightBar18',
	'lightBar19',

	'Profile',
	'Brightness',
	'Lock',
	'Mute',
	'G1',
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
	'G2',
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
	'G3',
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
	'G4',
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
	'G5',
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
	'G6',
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'Space',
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

export function init(): void {
	initializeDevice();
}

export function initializeDevice() {
	hid.setEndpoint(0x01, 0x01, 0xff42);

	Corsair.SetMode('Software');
	Corsair.OpenHandle('Lighting', Corsair.Endpoints.Lighting);

	Corsair.FetchFirmware();
	log(`Vid is [${decimalToHex(Corsair.FetchProperty('Vendor Id'), 4)}]`);
	log(`Pid is [${decimalToHex(Corsair.FetchProperty('Product Id'), 4)}]`);

	log(`HW Layout: ${Corsair.Layouts[Corsair.FetchProperty('HW Layout')]}`);
	log(`Polling Rate: ${Corsair.PollingRates[Corsair.FetchProperty('Polling Rate')]}`);

	Corsair.SetHWBrightness(1000);
}

export function render(): void {
	UpdateRGB();

	PollDeviceState();
	PollDeviceMode();
}

function PollDeviceState() {
	const PollInterval = 52000;

	if (Date.now() - (PollDeviceState as any).lastPollTime < PollInterval) {
		return;
	}

	if (Corsair.PingDevice()) {
		log(`Device Ping Successful!`);
	} else {
		log(`Device Ping Failed!`);
	}

	(PollDeviceState as any).lastPollTime = Date.now();
}

function PollDeviceMode() {
	const PollInterval = 5000;

	if (Date.now() - (PollDeviceMode as any).lastPollTime < PollInterval) {
		return;
	}

	const CurrentDeviceMode = Corsair.FetchProperty('Mode');

	log(`Current Device Mode: [${Corsair.Modes[CurrentDeviceMode]}]`);

	if (CurrentDeviceMode !== Corsair.Modes.Software) {
		log('Found device in Hardware Mode! Attempting to Reinitialize.');
		initializeDevice();
	}

	(PollDeviceMode as any).lastPollTime = Date.now();
}

export function shutdown() {
	Corsair.SetMode('Hardware');
}

function UpdateRGB(shutdown = false) {
	const RGBData = getColors(shutdown);

	Corsair.SendRGBData(RGBData);
}

export function getColors(shutdown = false) {
	const LedChannelSpacing = Corsair.config.LedChannelSpacing;

	const RGBData = new Array(LedChannelSpacing * 3).fill(0);

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		let col;

		if (shutdown) {
			col = hexToRgbOrEmpty(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgbOrEmpty(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		RGBData[vKeys[iIdx]] = col[0];
		RGBData[vKeys[iIdx] + LedChannelSpacing] = col[1];
		RGBData[vKeys[iIdx] + LedChannelSpacing * 2] = col[2];
	}

	return RGBData;
}

const Corsair = new ModernCorsairProtocol(options);
