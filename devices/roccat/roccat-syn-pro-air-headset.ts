import { writeHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-syn-pro-air-headset',
	name: 'Roccat Syn Pro Air',
	vendor: 'roccat',
	kind: 'headset',
	usb: [{ vid: 0x1e7d, pid: 0x3a3b }],
	grid: [7, 7],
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

const vKeys = [0, 1];
const vLedNames = ['Front', 'Rear'];
const vLedPositions = [
	[1, 0],
	[2, 0],
];
let SavedPollTimer = Date.now();
const PollModeInterval = 8000;

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	CheckConnectionStatus();

	writeHex('00 fe 01 00 00 00 09 08 02 00 ff ff ff ff ff ff ff ff ff', 64);

	writeHex('00 fe 02 00 00 01', 64);
	PollBattery();
}

export function shutdown() {
	sendColors(true);
}

export function render(): void {
	CheckConnectionStatus();
	GetBatteryStatus();
	sendColors();
}

function PollReconnectStatus() {
	let packet: any[] = [];

	do {
		packet = hid.read([0x00], 65);

		if (packet[1] == 0xe6 && packet[2] == 0x06 && packet[3] == 0x04 && packet[5] == 0x01) {
			return true;
		}
	} while (hid.getLastReadSize() > 0);

	return false;
}

function CheckConnectionStatus() {
	const status = PollReconnectStatus();

	if (status) {
		log('HeadSet Reconnected');
		hid.pause(1000);
		init();
	}
}

const BatteryDict = {
	0x05: 100,
	0x04: 75,
	0x03: 50,
	0x02: 25,
	0x01: 0,
};

function GetBatteryStatus() {
	if (Date.now() - SavedPollTimer < PollModeInterval) {
		return;
	}

	SavedPollTimer = Date.now();
	writeHex('00 fe 04', 64);
	PollBattery();
}

function PollBattery() {
	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0xa1;
	packet[2] = 0x07;
	packet[3] = 0x06;
	packet[4] = 0x20;
	hid.write(packet, 65);
	hid.pause(10);
	packet = hid.read(packet, 65);

	const Battery = packet[11];
	const Batterylevel = BatteryDict[Battery];

	if (Batterylevel == -1) {
		log('Battery Status Invalid. Repolling in 10 seconds.');
	} else {
		log(`Battery level is at ${Batterylevel} %`);
	}

	return Batterylevel;
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0xfe;
	packet[2] = 0x03;

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode == 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		packet[vKeys[iIdx] * 3 + 5] = col[0];
		packet[vKeys[iIdx] * 3 + 6] = col[1];
		packet[vKeys[iIdx] * 3 + 7] = col[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
