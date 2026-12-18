import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-arctis-pro-gamedac-headset',
	name: 'SteelSeries Arctis Pro GameDAC',
	vendor: 'steelseries',
	kind: 'headset',
	usb: [{ vid: 0x1038, pid: 0x1280 }],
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
			property: 'OLEDTimeout',
			group: '',
			label: 'Screen Timeout (Minutes)',
			type: 'combobox',
			values: ['1', '5', '10', '15', '30', '60', 'Never'],
			default: '30',
		},
		{
			property: 'OLEDBrightness',
			group: '',
			label: 'OLED Brightness',
			step: '1',
			type: 'number',
			min: '1',
			max: '10',
			default: '8',
		},
		{
			property: 'Sidetone',
			group: '',
			label: 'Sidetone Amount',
			type: 'combobox',
			values: ['None', 'Low', 'Medium', 'High'],
			default: 'None',
		},
		{
			property: 'MicVolume',
			group: '',
			label: 'Microphone Volume',
			step: '10',
			type: 'number',
			min: '0',
			max: '100',
			default: '100',
		},
		{
			property: 'Surround',
			group: '',
			label: 'Enable Surround Sound',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'EQ',
			group: '',
			label: 'EQ Type',
			type: 'combobox',
			values: ['Flat', 'Bass Boost', 'Reference', 'Smiley', 'Custom'],
			default: 'Flat',
		},
		{
			property: 'Gain',
			group: '',
			label: 'Extra Gain',
			type: 'boolean',
			default: 'true',
		},
		{
			property: 'Mode',
			group: '',
			label: 'Line Out Mix Mode',
			type: 'combobox',
			values: ['Standard', 'Custom'],
			default: 'Standard',
		},
		{
			property: 'VolumeGame',
			group: '',
			label: 'Game Mix Volume',
			step: '1',
			type: 'number',
			min: '0',
			max: '20',
			default: '10',
		},
		{
			property: 'VolumeChat',
			group: '',
			label: 'Chat Mix Volume',
			step: '1',
			type: 'number',
			min: '0',
			max: '20',
			default: '10',
		},
		{
			property: 'VolumeAux',
			group: '',
			label: 'Aux Mix Volume',
			step: '1',
			type: 'number',
			min: '0',
			max: '20',
			default: '10',
		},
		{
			property: 'VolumeMic',
			group: '',
			label: 'Mic Mix Volume',
			step: '1',
			type: 'number',
			min: '0',
			max: '20',
			default: '10',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let OLEDTimeout: any;
declare let OLEDBrightness: any;
declare let Sidetone: any;
declare let MicVolume: any;
declare let Surround: any;
declare let EQ: any;
declare let Gain: any;
declare let Mode: any;
declare let VolumeGame: any;
declare let VolumeChat: any;
declare let VolumeAux: any;
declare let VolumeMic: any;

const vLedNames = ['Left Can', 'Right Can', 'Mic Led', 'Muted Mic Led'];

const vLedPositions = [
	[0, 0],
	[2, 0],
	[2, 0],
	[1, 1],
];

const OLEDBrightnessDict = {
	1: 0x18,
	2: 0x30,
	3: 0x48,
	4: 0x60,
	5: 0x78,
	6: 0x90,
	7: 0xa8,
	8: 0xc0,
	9: 0xd8,
	10: 0xf0,
};

const OLEDTimeoutDict = {
	1: 0xea,
	5: 0xe0,
	10: 0xc0,
	15: 0xa0,
	30: 0x40,
	60: 0x80,
	Never: 0x00,
};

const OLEDTimeoutDict2 = {
	1: 0x60,
	5: 0x93,
	10: 0x27,
	15: 0xbb,
	30: 0x77,
	60: 0xee,
	Never: 0x00,
};

const OLEDTimeoutDict3 = {
	1: 0x00,
	5: 0x04,
	10: 0x09,
	15: 0x0d,
	30: 0x1b,
	60: 0x36,
	Never: 0x00,
};

const MicVolumeDict = {
	0: '80',
	10: '0',
	20: '80',
	30: '0',
	40: '80',
	50: '0',
	60: '80',
	70: '0',
	80: '0',
	90: '0',
	100: '0',
};

const MicVolumeDict2 = {
	0: 'f5',
	10: 'f7',
	20: 'f8',
	30: 'fa',
	40: 'fb',
	50: 'fd',
	60: 'fe',
	70: '0',
	80: '1',
	90: '2',
	100: '3',
};

const SidetoneDict = {
	None: '0',
	Low: '1',
	Medium: '2',
	High: '3',
};

const EQDict = {
	'Flat': '0',
	'Bass Boost': '1',
	'Reference': '2',
	'Smiley': '3',
	'Custom': '4',
};

const ModeDict = {
	Standard: '1',
	Custom: '2',
};

const VolumeMixDict = {
	0: '0x14',
	1: '0x13',
	2: '0x12',
	3: '0x11',
	4: '0x10',
	5: '0x0F',
	6: '0x0E',
	7: '0x0D',
	8: '0x0C',
	9: '0x0B',
	10: '0x0A',
	11: '0x09',
	12: '0x08',
	13: '0x07',
	14: '0x06',
	15: '0x05',
	16: '0x04',
	17: '0x03',
	18: '0x02',
	19: '0x01',
	20: '0x00',
};

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	grabFirmware();
	hid.write([0x00, 0x2c, 0x01, 0x00], 4);
	grabSettings();
	grabUnknown();
	grabScreenSettings();
	hid.write([0x00, 0x85, 0x18, 0x00], 3);
	setCustomEQ();
}

export function render(): void {
	sendColors();
}

export function shutdown() {
	hid.write([0x00, 0x2c, 0x00, 0x00], 4);
}

export function onOLEDTimeoutChanged() {
	setOLEDTimeout();
}

export function onOLEDBrightnessChanged() {
	setOLEDBrightness();
}

export function onSidetoneChanged() {
	setSidetone();
}

export function onMicVolumeChanged() {
	setVolume();
}

export function onSurroundChanged() {
	setSurround();
}

export function onEQChanged() {
	setEQ();
}

export function onGainChanged() {
	setGain();
}

export function onModeChanged() {
	setMode();
}

export function onVolumeGameChanged() {
	setMix();
}

export function onVolumeChatChanged() {
	setMix();
}

export function onVolumeAuxChanged() {
	setMix();
}

export function onVolumeMicChanged() {
	setMix();
}

function grabFirmware() {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x10;
	hid.write(packet, 4);

	packet = hid.read(packet, 64);

	const DSPByte1 = packet[2];
	const DSPByte2 = packet[6];
	const DSPByte3 = packet[10];
	const DSPByte4 = packet[14];
	log('DSP Firmware Version: ' + DSPByte1 + '.' + DSPByte2 + '.' + DSPByte3 + '.' + DSPByte4);

	const MCUByte1 = packet[18];
	const MCUByte2 = packet[22];
	const MCUByte3 = packet[26];

	log('MCU Firmware Version: ' + MCUByte1 + '.' + MCUByte2 + '.' + MCUByte3);

	const HeadsetByte1 = packet[35];
	const HeadsetByte2 = packet[36];

	log('Headset Firmware Version: ' + HeadsetByte1 + '.' + HeadsetByte2);
}

function grabSettings() {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x20;
	hid.write(packet, 4);

	packet = hid.read(packet, 64);
}

function grabUnknown() {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0xa0;
	hid.write(packet, 4);

	packet = hid.read(packet, 64);
}

function grabScreenSettings() {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x80;
	hid.write(packet, 4);

	packet = hid.read(packet, 64);
}

function setOLEDBrightness() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x85;
	packet[2] = OLEDBrightnessDict[OLEDBrightness];

	hid.pause(100);
	hid.write(packet, 4);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function setOLEDTimeout() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x83;
	packet[2] = OLEDTimeoutDict[OLEDTimeout];
	packet[3] = OLEDTimeoutDict2[OLEDTimeout];
	packet[4] = OLEDTimeoutDict3[OLEDTimeout];

	hid.pause(100);
	hid.write(packet, 6);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function setSidetone() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x39;
	packet[2] = SidetoneDict[Sidetone];

	hid.pause(100);
	hid.write(packet, 4);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function setVolume() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x37;
	packet[4] = MicVolumeDict[MicVolume];
	packet[5] = MicVolumeDict2[MicVolume];

	hid.write(packet, 7);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function setSurround() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x2a;
	packet[2] = Surround;

	hid.pause(100);
	hid.write(packet, 4);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function setEQ() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x2e;
	packet[2] = EQDict[EQ];

	hid.pause(100);
	hid.write(packet, 4);
	hid.write([0x00, 0xa3, 0x00], 3);
}

const band1 = 0x05;
const band2 = 0x05;
const band3 = 0x05;
const band4 = 0x05;
const band5 = 0x05;
const band6 = 0x05;
const band7 = 0x05;
const band8 = 0x05;
const band9 = 0x05;
const band10 = 0x05;

function setCustomEQ() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x33;
	packet[5] = band1;
	packet[9] = band2;
	packet[13] = band3;
	packet[17] = band4;
	packet[21] = band5;
	packet[25] = band6;
	packet[29] = band7;
	packet[33] = band8;
	packet[37] = band9;
	packet[41] = band10;

	hid.pause(100);
	hid.write(packet, 64);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function setGain() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x27;
	packet[2] = Gain ? 0x02 : 0x01;

	hid.pause(100);
	hid.write(packet, 4);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function setMode() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x43;
	packet[2] = ModeDict[Mode];

	hid.pause(100);
	hid.write(packet, 4);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function setMix() {
	const packet: any[] = [];

	packet[0] = 0x00;
	packet[1] = 0x47;
	packet[2] = VolumeMixDict[VolumeGame];
	packet[3] = VolumeMixDict[VolumeChat];
	packet[4] = VolumeMixDict[VolumeAux];
	packet[5] = VolumeMixDict[VolumeMic];

	hid.pause(100);
	hid.write(packet, 7);
	hid.write([0x00, 0xa3, 0x00], 3);
}

function sendColors(shutdown = false) {
	for (let index = 0; index < 4; index++) {
		const packet: any[] = [];

		packet[0] = 0x00;
		packet[1] = 0xaa;
		packet[2] = index;

		const iPxX = vLedPositions[index][0];
		const iPxY = vLedPositions[index][1];
		let color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode == 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		packet[3] = color[0];
		packet[4] = color[1];
		packet[5] = color[2];

		packet[6] = 0xff;
		packet[7] = 0x32;
		packet[8] = 0xc8;
		packet[9] = 0xc8;
		packet[10] = 0x00;

		packet[11] = index;
		packet[12] = 0x01;

		hid.write(packet, 14);
		hid.pause(20);
	}

	hid.write([0x00, 0xa5, 0x08, 0x0a, 0x00], 5);
	hid.write([0x00, 0xa5, 0x03, 0x0a, 0x00], 5);
	hid.write([0x00, 0xa5, 0x04, 0x0a, 0x00], 5);
	hid.write([0x00, 0xa3, 0x00], 3);
	hid.pause(150);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
