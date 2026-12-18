import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-dark-core-pro-se-mouse-wired',
	name: 'Corsair Dark Core RGB Pro SE Wired Mode',
	vendor: 'corsair',
	kind: 'mouse',
	usb: [{ vid: 0x1b1c, pid: 0x1b7e }],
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
		{
			property: 'DpiControl',
			group: 'mouse',
			label: 'Enable Dpi Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '18000',
			default: '800',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;
const vLedNames = [
	'Scroll Wheel',
	'Side Led 1',
	'Side Led 2',
	'Side Led 3',
	'Side Led 4',
	'Side Led 5',
	'logo',
	'Right Side Led',
	'Dpi 1',
	'dpi 2',
	'Dpi 3',
	'Battery indicator',
];

const vLedPositions = [
	[3, 0],
	[0, 1],
	[0, 2],
	[0, 3],
	[0, 4],
	[0, 5],
	[3, 5],
	[5, 5],
	[0, 0],
	[0, 1],
	[0, 2],
	[3, 1],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

function Corsair_Get(index?: any) {
	let packet = [0x00, CORSAIR_COMMAND, CORSAIR_READ, index, 0x00];
	hid.write(packet, 65);
	packet = hid.read(packet, 65);

	return packet[4] | (packet[5] << 8);
}

function Corsair_Set(index?: any, value?: any) {
	let packet = [0x00, CORSAIR_COMMAND, CORSAIR_WRITE, index, 0x00, value & 0xff, (value >> 8) & 0xff];
	hid.write(packet, 65);
	packet = hid.read(packet, 65);

	if (packet[3] == 3) {
		log(`Set Packet Error`);
	}
}

function Corsair_Open_Endpoint(endpoint?: any) {
	let packet = [0x00, CORSAIR_COMMAND, CORSAIR_ENDPOINT, 0x00, endpoint];
	hid.write(packet, 65);
	packet = hid.read(packet, 65);

	if (packet[3] == 3) {
		log(`Open Endpoint Error`);
	}
}

function EnableSoftwareControl() {
	Corsair_Set(CORSAIR_MODE, CORSAIR_SOFTWARE_MODE);
	log(`Mode is Now ${Corsair_Get(CORSAIR_MODE)}`);
	Corsair_Open_Endpoint(CORSAIR_LIGHTING_ENDPOINT);
}

function ReturnToHardwareControl() {
	Corsair_Set(CORSAIR_MODE, CORSAIR_HARDWARE_MODE);
	log(`Mode is Now ${Corsair_Get(CORSAIR_MODE)}`);
}
const CORSAIR_WRITE = 0x01;
const CORSAIR_READ = 0x02;
const CORSAIR_COMMAND = 0x08;
const CORSAIR_ENDPOINT = 0x0d;

const CORSAIR_POLL_RATE = 0x01;
const CORSAIR_BRIGHTNESS = 0x02;
const CORSAIR_MODE = 0x03;
const CORSAIR_ANGLE_SNAP = 0x07;
const CORSAIR_VID = 0x11;
const CORSAIR_PID = 0x12;
const CORSAIR_BATTERY_LEVEL = 0x0f;
const CORSAIR_BATTERY_STATUS = 0x10;
const CORSAIR_DPI_X = 0x21;
const CORSAIR_DPI_Y = 0x22;

const CORSAIR_LIGHTING_ENDPOINT = 1;
const CORSAIR_HARDWARE_MODE = 1;
const CORSAIR_SOFTWARE_MODE = 2;

export function init(): void {
	if (Corsair_Get(CORSAIR_MODE) == CORSAIR_HARDWARE_MODE) {
		EnableSoftwareControl();
	}

	log(`Poll Rate is ${Corsair_Get(CORSAIR_POLL_RATE)}`);
	log(`Angle Snap is ${Corsair_Get(CORSAIR_ANGLE_SNAP)}`);
	log(`Vid is ${Corsair_Get(CORSAIR_VID)}`);
	log(`Pid is ${Corsair_Get(CORSAIR_PID)}`);
	log(`Battery Level is ${Corsair_Get(CORSAIR_BATTERY_LEVEL) / 10}%`);
	log(`Battery Status is ${Corsair_Get(CORSAIR_BATTERY_STATUS)}`);
	log(`DPI x is ${Corsair_Get(CORSAIR_DPI_X)}`);
	log(`DPI y is ${Corsair_Get(CORSAIR_DPI_Y)}`);
	log(`Brightness is ${Corsair_Get(CORSAIR_BRIGHTNESS)}`);
	log(`DPI Profile is ${Corsair_Get(0x1e)}`);

	setbrightness(1000);
}

let savedDpi1;

function setDpi(dpi?: any) {
	savedDpi1 = dpi;
	Corsair_Set(CORSAIR_DPI_X, savedDpi1);
	Corsair_Set(CORSAIR_DPI_Y, savedDpi1);

	log(`DPI x is now ${Corsair_Get(CORSAIR_DPI_X)}`);
	log(`DPI y is now ${Corsair_Get(CORSAIR_DPI_Y)}`);
}

function setbrightness(Brightness?: any) {
	Corsair_Set(CORSAIR_BRIGHTNESS, Brightness);
	log(`Brightness is now ${Corsair_Get(CORSAIR_BRIGHTNESS)}`);
}
export function render(): void {
	sendColors();

	if (dpi1 != savedDpi1) {
		setDpi(dpi1);
	}
}

function sendColors(shutdown = false) {
	let packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x08;
	packet[0x02] = 0x06;
	packet[0x03] = 0x00;
	packet[0x04] = 0x24;
	packet[0x05] = 0x00;
	packet[0x06] = 0x00;
	packet[0x07] = 0x00;

	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];
	var col = leds.color(iX, iY);

	const red = new Array(12).fill(0);
	const green = new Array(12).fill(0);
	const blue = new Array(12).fill(0);

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col: Color;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		red[iIdx] = col[0];
		green[iIdx] = col[1];
		blue[iIdx] = col[2];
	}

	packet = packet.concat(red.splice(0, 12));
	packet = packet.concat(green.splice(0, 12));
	packet = packet.concat(blue.splice(0, 12));

	hid.write(packet, 65);
	hid.read(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}

export function shutdown() {
	if (Corsair_Get(CORSAIR_MODE) == CORSAIR_SOFTWARE_MODE) {
		ReturnToHardwareControl();
	}
}
