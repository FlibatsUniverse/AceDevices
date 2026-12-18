import { xorChecksum } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'roccat/roccat-kain-200-mouse-wired',
	name: 'Roccat Kain 200',
	vendor: 'roccat',
	kind: 'mouse',
	usb: [{ vid: 0x1e7d, pid: 0x2d5f }],
	grid: [3, 3],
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

const vLedNames = ['Scroll Wheel', 'Logo 1'];

const vLedPositions = [
	[1, 0],
	[1, 2],
];

const BatteryDict = {
	71: 100,
	64: 80,
	65: 60,
	66: 40,
	67: 20,
	68: 0,
};

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	Batterylevel();
}

export function render(): void {
	sendZone();
}

export function shutdown() {
	sendZone(true);
}

function Batterylevel() {
	let packet: any[] = [];

	packet[0] = 0x08;
	packet[1] = 0x03;
	packet[2] = 0x40;
	packet[3] = 0x00;
	packet[4] = 0x4b;

	hid.sendReport(packet, 22);
	hid.pause(1000);
	hid.setEndpoint(2, 0x0000, 0xff00);
	packet = hid.read(packet, 22);
	packet = hid.read(packet, 22);
	log(packet);

	const Batt = packet[5];
	const Batterylevel = BatteryDict[Batt];
	log('Battery Percentage is : ' + Batterylevel + ' %');
	hid.setEndpoint(2, 0x0001, 0xff01);
}

function sendZone(shutdown = false) {
	hid.setEndpoint(2, 0x0001, 0xff01);

	const packet: any[] = [];
	packet[0] = 0x08;
	packet[1] = 0x09;
	packet[2] = 0x33;
	packet[3] = 0x00;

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

		packet[vKeys[iIdx] * 3 + 4] = col[0];
		packet[vKeys[iIdx] * 3 + 5] = col[1];
		packet[vKeys[iIdx] * 3 + 6] = col[2];
	}

	packet[10] = xorChecksum(packet, 10);
	hid.sendReport(packet, 22);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2 || endpoint.interface === 1;
}
