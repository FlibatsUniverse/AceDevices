import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-elo-7-1-air-headset',
	name: 'Roccat Elo 7.1 Air',
	vendor: 'roccat',
	kind: 'headset',
	usb: [{ vid: 0x1e7d, pid: 0x3a37 }],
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

const vKeys = [0];
const vLedNames = ['Cans'];
const vLedPositions = [[1, 0]];
let SavedPollTimer = Date.now();
const PollModeInterval = 10000;
const BatteryDict = {
	6: -1,
	4: 100,
	3: 75,
	2: 50,
	1: 25,
	0: 0,
};
let Deviceconnected = true;
export function ledNames() {
	return vLedNames;
}
export function ledPositions() {
	return vLedPositions;
}

function PollConnectionStatus() {
	let packet: any[] = [];

	do {
		packet = hid.read([0x00], 65);

		if (packet[1] == 0xe0 && packet[2] == 0x06 && packet[3] == 0x03 && packet[5] == 0x01) {
			Deviceconnected = true;

			return true;
		} else if (packet[1] == 0xe6 && packet[2] == 0x06 && packet[3] == 0x04) {
			Deviceconnected = false;
		}
	} while (hid.getLastReadSize() > 0);

	while (Deviceconnected == false) {
		packet = hid.read([0x00], 65);

		if (packet[1] == 0xe0 && packet[2] == 0x06 && packet[3] == 0x03 && packet[5] == 0x01) {
			Deviceconnected = true;

			return true;
		}

		hid.pause(15000);
	}

	return false;
}

function CheckConnectionStatus() {
	const status = PollConnectionStatus();

	if (status) {
		log('Headset Reconnected');
		hid.pause(20000);

		hid.read([0x00], 65);

		init();
	}
}
export function init(): void {
	hid.write([0x00, 0xff, 0x02], 64);
	hid.pause(10);
	hid.write([0x00, 0xff, 0x03, 0x00, 0x01, 0x00, 0x01], 64);
	hid.pause(10);
	hid.write([0x00, 0xff, 0x04], 64);
	hid.pause(10);
	hid.write([0x00, 0xff, 0x01], 64);
	hid.pause(10);

	hid.read([0x00], 65);
}
export function render(): void {
	sendZone();
	GetBatteryStatus();
	CheckConnectionStatus();
}
export function shutdown() {
	sendZone(true);
}

function GetBatteryStatus() {
	if (Date.now() - SavedPollTimer < PollModeInterval) {
		return;
	}

	SavedPollTimer = Date.now();
	PollBattery();
}

function PollBattery() {
	let packet = hid.read([0x00], 65);
	packet = [];
	packet[0] = 0x00;
	packet[1] = 0x8a;
	packet[2] = 0x07;
	packet[3] = 0x06;
	hid.write(packet, 65);
	hid.pause(10);
	packet = hid.read(packet, 65);

	const Battery = packet[5];
	const Batterylevel = BatteryDict[Battery];

	if (Batterylevel == -1) {
		log('Battery Status Invalid. Repolling in 10 seconds.');
	} else {
		log(`Battery level is at ${Batterylevel} %`);
	}

	return Batterylevel;
}

function sendZone(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0xff;
	packet[2] = 0x04;

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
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

		packet[vKeys[iIdx] * 3 + 5] = col[0];
		packet[vKeys[iIdx] * 3 + 6] = col[1];
		packet[vKeys[iIdx] * 3 + 7] = col[2];
	}

	hid.write(packet, 65);
}
export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
