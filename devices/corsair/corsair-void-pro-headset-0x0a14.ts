import { writeHex } from '../../lib/hex';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-void-pro-headset-0x0a14',
	name: 'Corsair Void Pro Headset',
	vendor: 'corsair',
	kind: 'headset',
	usb: [{ vid: 0x1b1c, pid: 0x0a14 }],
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
		{
			property: 'SidetoneControl',
			group: '',
			label: 'Sidetone',
			type: 'combobox',
			values: ['Off', 'On'],
			default: 'Off',
		},
		{
			property: 'SidetoneAmount',
			group: '',
			label: 'Sidetone Amount',
			step: '1',
			type: 'number',
			min: '0',
			max: '100',
			default: '0',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let SidetoneControl: any;
declare let SidetoneAmount: any;

const vLedNames = ['Left Cans', 'Right Can'];

const vLedPositions = [
	[0, 2],
	[2, 2],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.setEndpoint(3, 1, 0xffc5);

	writeHex('C8 01', 20);

	if (SidetoneControl) {
		setSidetone();
	}

	ReadBattery();
}

export function render(): void {
	sendColors();
}

export function onSidetoneAmountChanged() {
	setSidetone();
}

function setSidetone() {
	hid.setEndpoint(3, 1, 0xff00);

	const packet: any[] = [];
	packet[0x00] = 0xff;
	packet[0x01] = 0x0b;
	packet[0x02] = 0x00;
	packet[0x03] = 0xff;
	packet[0x04] = 0x04;
	packet[0x05] = 0x0e;
	packet[0x06] = 0xff;
	packet[0x07] = 0x05;
	packet[0x08] = 0x01;
	packet[0x09] = 0x04;
	packet[0x0a] = 0x00;
	packet[0x0b] = SidetoneAmount + 200;
	packet[0x0c] = 0x00;
	packet[0x0d] = 0x00;
	packet[0x0e] = 0x00;
	packet[0x0f] = 0x00;
	log('Sidetone is set to: ' + SidetoneAmount);
	hid.sendReport(packet, 64);
	ReadBattery();
}

function ReadBattery() {
	hid.setEndpoint(3, 1, 0xffc5);

	let packet: any[] = [];
	packet[0x00] = 0xc9;
	packet[0x01] = 0x0b;

	hid.write(packet, 20);

	packet = hid.read(packet, 20);

	if (packet[2] >= 101) {
		var Battery: any = packet[2] - 128;
		log('Battery Percentage: ' + Battery + '%');
	} else if (packet[2] != 0) {
		var Battery = packet[2];
		log('Battery Percentage: ' + Battery + '%');
	}
}

function sendColors(shutdown = false) {
	new Array(3).fill(0);
	new Array(3).fill(0);
	new Array(3).fill(0);

	hid.setEndpoint(3, 1, 0xffc5);

	const packet: any[] = [];
	packet[0x00] = 0xcb;
	packet[0x01] = 0x06;
	packet[0x02] = 0x1c;
	packet[0x03] = 0xff;
	packet[0x04] = 0x16;
	packet[0x05] = 0xdc;
	packet[0x06] = 0x17;
	packet[0x07] = 0x9a;
	packet[0x08] = 0x1d;
	packet[0x09] = 0xff;
	packet[0x0a] = 0x18;
	packet[0x0b] = 0xdc;
	packet[0x0c] = 0x19;
	packet[0x0d] = 0x9a;

	for (let zone_idx = 0; zone_idx < vLedPositions.length; zone_idx++) {
		const iX = vLedPositions[zone_idx][0];
		const iY = vLedPositions[zone_idx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iX, iY);
		}

		packet[zone_idx * 6 + 3] = col[0];
		packet[zone_idx * 6 + 5] = col[1];
		packet[zone_idx * 6 + 7] = col[2];
	}

	hid.write(packet, 20);
	hid.pause(30);
}

export function match(endpoint: HidEndpoint) {
	return (
		(endpoint.interface === 3 && endpoint.usage === 1 && endpoint.usage_page === 0xffc5) ||
		(endpoint.interface === 3 && endpoint.usage === 1 && endpoint.usage_page === 0xff00)
	);
}

export function shutdown() {
	hid.setEndpoint(3, 1, 0xffc5);

	writeHex('C8 00', 20);
}
