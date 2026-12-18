import { sendReportHex, writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'corsair/corsair-k55-rgb-keyboard',
	name: 'Corsair K55 RGB Keyboard',
	vendor: 'corsair',
	kind: 'keyboard',
	usb: [{ vid: 0x1b1c, pid: 0x1b3d }],
	grid: [5, 2],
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
			property: 'layout',
			group: '',
			label: 'Keyboard Layout',
			type: 'combobox',
			values: ['ANSI', 'ISO'],
			default: 'ANSI',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let layout: any;

export function init(): void {
	sendReportHex('00 0E 01', 65);

	let packet = [0x0e, 0x01];
	packet = hid.getReport(packet, 65);

	const firmware = `firmware version = ${packet[10]}.${packet[9].toString(16)}`;
	log(firmware);

	writeHex('00 07 04 02', 65);
	writeHex('00 07 05 02 00 03', 65);

	InitScanCodes();
}
let savedLayout;
const SkippedKeys_ANSI = [49, 63, 65, 66, 81, 83, 85, 111, 126, 127, 128, 129];
const SkippedKeys_ISO = [63, 65, 66, 72, 80, 83, 85, 111, 126, 127, 128, 129];
const LayoutDict = {
	ANSI: SkippedKeys_ANSI,
	ISO: SkippedKeys_ISO,
};

function InitScanCodes() {
	writeHex('00 07 05 08 00 01', 65);
	savedLayout = layout;
	log(`Setting layout to ${savedLayout}`);

	const ScanCodes: any[] = [];

	for (let ScanCode = 0; ScanCode < 120 + LayoutDict[layout].length; ScanCode++) {
		if (LayoutDict[layout].includes(ScanCode)) {
			continue;
		}

		ScanCodes.push(ScanCode);
		ScanCodes.push(0xc0);
	}

	for (let packetCount = 0; packetCount < 4; packetCount++) {
		let packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0x07;
		packet[2] = 0x40;
		packet[3] = 0x1e;
		packet[4] = 0x00;
		packet = packet.concat(ScanCodes.splice(0, 60));
		hid.write(packet, 65);
	}
}

export function shutdown() {
	writeHex('00 07 04 01', 65);
	writeHex('00 07 05 01 00 03', 65);
}

const vKeyNames = ['Zone1', 'Zone2', 'Zone3'];

const vKeyPositions = [
	[1, 0],
	[2, 0],
	[3, 0],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function render(): void {
	if (savedLayout != layout) {
		InitScanCodes();
	}

	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x07;
	packet[0x02] = 0x25;
	packet[0x03] = 0x00;
	packet[0x04] = 0x00;

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		const mxPxColor = leds.color(iPxX, iPxY);
		packet[0x05 + iIdx * 3] = mxPxColor[0];
		packet[0x05 + iIdx * 3 + 1] = mxPxColor[1];
		packet[0x05 + iIdx * 3 + 2] = mxPxColor[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
