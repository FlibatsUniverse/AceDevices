import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-sabre-rgb-optical-mouse',
	name: 'Corsair Sabre RGB Optical',
	vendor: 'corsair',
	kind: 'mouse',
	usb: [{ vid: 0x1b1c, pid: 0x1b2f }],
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
			max: '12400',
			default: '800',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;

const CORSAIR_COMMAND_WRITE = 0x07;

const CORSAIR_LIGHTING_CONTROL_HARDWARE = 0x01;
const CORSAIR_LIGHTING_CONTROL_SOFTWARE = 0x02;

const CORSAIR_PROPERTY_SPECIAL_FUNCTION = 0x04;
const CORSAIR_PROPERTY_SUBMIT_MOUSE_COLOR = 0x22;

let savedDpi1;
const vLedNames = ['Scroll Zone', 'Front Zone', 'N/A', 'Logo Zone'];

const vLedPositions = [
	[1, 1],
	[1, 0],
	[1, 1],
	[1, 2],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

function EnableSoftwareControl() {
	const packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_SPECIAL_FUNCTION;
	packet[0x03] = CORSAIR_LIGHTING_CONTROL_SOFTWARE;

	hid.write(packet, 65);
}

function setDpi(dpi?: any) {
	savedDpi1 = dpi;

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x07;
	packet[2] = 0x13;
	packet[3] = 0xd2;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = dpi % 256;
	packet[7] = Math.floor(dpi / 256);
	packet[8] = dpi % 256;
	packet[9] = Math.floor(dpi / 256);
	packet[10] = 0xff;
	hid.write(packet, 65);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x07;
	packet[2] = 0x13;
	packet[3] = 0x02;
	packet[4] = 0x00;
	packet[5] = 0x02;
	hid.write(packet, 65);
}

function ReturnToHardwareControl() {
	const packet: any[] = [];

	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_SPECIAL_FUNCTION;
	packet[0x03] = CORSAIR_LIGHTING_CONTROL_HARDWARE;

	hid.write(packet, 65);
}

export function init(): void {
	EnableSoftwareControl();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}
}

export function render(): void {
	sendColors();

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_SUBMIT_MOUSE_COLOR;
	packet[0x03] = 0x04;
	packet[0x04] = 0x01;

	const zoneId = [4, 3, 1, 2];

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

		packet[zone_idx * 4 + 5] = zoneId[zone_idx];
		packet[zone_idx * 4 + 6] = col[0];
		packet[zone_idx * 4 + 7] = col[1];
		packet[zone_idx * 4 + 8] = col[2];
	}

	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}

export function shutdown() {
	const packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = CORSAIR_COMMAND_WRITE;
	packet[0x02] = CORSAIR_PROPERTY_SUBMIT_MOUSE_COLOR;
	packet[0x03] = 0x04;
	packet[0x04] = 0x01;

	const zoneId = [4, 3, 1, 2];

	for (let zone_idx = 0; zone_idx < vLedPositions.length; zone_idx++) {
		const iX = vLedPositions[zone_idx][0];
		const iY = vLedPositions[zone_idx][1];
		leds.color(iX, iY);
		packet[zone_idx * 4 + 5] = zoneId[zone_idx];
		packet[zone_idx * 4 + 6] = 255;
		packet[zone_idx * 4 + 7] = 0;
		packet[zone_idx * 4 + 8] = 0;
	}

	hid.write(packet, 65);
	ReturnToHardwareControl();
}
