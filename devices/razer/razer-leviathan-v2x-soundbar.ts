import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-leviathan-v2x-soundbar',
	name: 'Razer Leviathan V2X',
	vendor: 'razer',
	kind: 'speaker',
	usb: [{ vid: 0x1532, pid: 0x054a }],
	grid: [14, 1],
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

const transactionID = 0x1f;

const vLedNames = [
	'LED 1',
	'LED 2',
	'LED 3',
	'LED 4',
	'LED 5',
	'LED 6',
	'LED 7',
	'LED 8',
	'LED 9',
	'LED 10',
	'LED 11',
	'LED 12',
	'LED 13',
	'LED 14',
];
const vLedPositions = [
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
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	getDeviceMode();
	getDeviceFirmwareVersion();
	getDeviceSerial();
	packetSend([0x07, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x06, 0x0f, 0x02, 0x00, 0x00, 0x08, 0x00, 0x01], 91);
	hid.pause(20);
	packetSend([0x07, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x06, 0x0f, 0x02, 0x00, 0x00, 0x08, 0x01, 0x01], 91);
	hid.pause(20);
	packetSend([0x07, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x2f, 0x0f, 0x03, 0x00, 0x00, 0x00, 0x00, 0x0d], 91);
	hid.pause(20);
	packetSend([0x07, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x06, 0x0f, 0x02, 0x00, 0x00, 0x08], 91);
	hid.pause(20);
	packetSend([0x07, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x02, 0x07, 0x03], 91);
	hid.pause(20);
	packetSend([0x07, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x2f, 0x0f, 0x03, 0x00, 0x00, 0x00, 0x00, 0x0d], 91);
	hid.pause(20);
	packetSend([0x07, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x03, 0x0f, 0x04, 0x01, 0x00, 0xcc], 91);
	hid.pause(20);
}

export function render(): void {
	setDeviceColor();
}

export function shutdown() {
	setDeviceHardwareMode();
}

function packetSend(packet?: any, length?: any) {
	const packetToSend = packet;
	packetToSend[89] = razerCrc(packet);
	hid.sendReport(packetToSend, length);
}

function getDeviceMode() {
	const packet = [0x07, 0x00, transactionID, 0x00, 0x00, 0x00, 0x02, 0x00, 0x84];
	packetSend(packet, 91);

	let returnpacket = hid.getReport(packet, 91);
	hid.pause(20);
	returnpacket = hid.getReport(packet, 91);

	const deviceMode = returnpacket[9];
	log('Current Device Mode: ' + deviceMode);

	if (deviceMode !== 3) {
		setDeviceSoftwareMode();
	}
}

function setDeviceHardwareMode() {
	const packet = [0x07, 0x00, transactionID, 0x00, 0x00, 0x00, 0x02, 0x00, 0x04, 0x00];
	packetSend(packet, 91);
	hid.pause(20);

	hid.getReport(packet, 91);
	hid.getReport(packet, 91);
}

function setDeviceSoftwareMode() {
	const packet = [0x07, 0x00, transactionID, 0x00, 0x00, 0x00, 0x02, 0x00, 0x04, 0x03];
	packetSend(packet, 91);
	hid.pause(20);

	hid.getReport(packet, 91);
	hid.getReport(packet, 91);
}

function getDeviceSerial() {
	const packet = [0x07, 0x00, transactionID, 0x00, 0x00, 0x00, 0x16, 0x00, 0x82];
	packetSend(packet, 91);
	hid.pause(20);

	let returnpacket = hid.getReport(packet, 91);
	returnpacket = hid.getReport(packet, 91);

	const Serialpacket = returnpacket.slice(9, 24);
	const SerialString = String.fromCharCode(...Serialpacket);
	log('Device Serial: ' + SerialString);
}

function getDeviceFirmwareVersion() {
	const packet = [0x07, 0x00, transactionID, 0x00, 0x00, 0x00, 0x02, 0x00, 0x81];
	packetSend(packet, 91);
	hid.pause(20);

	let returnpacket = hid.getReport(packet, 91);
	returnpacket = hid.getReport(packet, 91);

	const FirmwareByte1 = returnpacket[9];
	const FirmwareByte2 = returnpacket[10];
	log('Firmware Version: ' + FirmwareByte1 + '.' + FirmwareByte2);
}

function getDeviceColor() {
	const rgbdata: any[] = [];

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col;

		if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		const iLedIdx = iIdx * 3;
		rgbdata[iLedIdx] = col[0];
		rgbdata[iLedIdx + 1] = col[1];
		rgbdata[iLedIdx + 2] = col[2];
	}

	return rgbdata;
}

function setDeviceColor() {
	const rgbdata = getDeviceColor();
	const colorpacket = [0x07, 0x00, transactionID, 0x00, 0x00, 0x00, 0x2f, 0x0f, 0x03, 0x00, 0x00, 0x00, 0x00, 0x0d];
	colorpacket.push(...rgbdata);
	packetSend(colorpacket, 91);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage === 0x0001;
}
