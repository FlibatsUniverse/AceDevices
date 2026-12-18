import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'nzxt/nzxt-lift-mouse',
	name: 'NZXT Lift',
	vendor: 'nzxt',
	kind: 'mouse',
	usb: [{ vid: 0x1e71, pid: 0x2100 }],
	grid: [3, 4],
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
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI 1',
			step: '50',
			type: 'number',
			min: '100',
			max: '16000',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '50',
			type: 'number',
			min: '100',
			max: '16000',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '50',
			type: 'number',
			min: '100',
			max: '16000',
			default: '1600',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '50',
			type: 'number',
			min: '100',
			max: '16000',
			default: '2000',
		},
		{
			property: 'LOD',
			group: 'mouse',
			label: 'High Lift Off Distance',
			type: 'boolean',
			default: 'false',
			tooltip:
				'This setting determines how high off the table the mouse is before it stops registering inputs. Low is 2mm, High is 3mm.',
		},
		{
			property: 'pollingrate',
			group: 'mouse',
			label: 'High Polling Rate',
			type: 'boolean',
			default: 'true',
			tooltip:
				'This setting determines how high off the table the mouse is before it stops registering inputs. Low is 500Hz, High is 1000Hz.',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;
declare let LOD: any;
declare let pollingrate: any;

const vLedNames = ['Zone'];

const vLedPositions = [[0, 0]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	Header();
	Header2();
	SetDpi();
}

export function render(): void {
	sendColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendColors(shutdownColor);
	}
}

export function ondpi1Changed() {
	Header();
	Header2();
	SetDpi();
}

export function ondpi2Changed() {
	Header();
	Header2();
	SetDpi();
}

export function ondpi3Changed() {
	Header();
	Header2();
	SetDpi();
}

export function ondpi4Changed() {
	Header();
	Header2();
	SetDpi();
}

function SetDpi() {
	const packet = [
		0x43,
		0x8b,
		0x00,
		0x96,
		pollingrate ? 0x01 : 0x00,
		LOD ? 0x00 : 0x01,
		0x04,
		0x02,
		dpi1 / 100,
		dpi2 / 100,
		dpi3 / 100,
		dpi4 / 100,
		0x00,
		0x32,
	];
	hid.write(packet, 64);

	const applyPacket = [0x43, 0x81, 0x00, 0x9a];
	hid.write(applyPacket, 64);
}

function Header() {
	const packet = [0x43, 0x81, 0x00, 0x84];
	hid.write(packet, 10);
}

function Header2() {
	const packet = [0x43, 0x81, 0x00, 0x86];
	hid.write(packet, 10);
}

function sendColors(overrideColor?: any) {
	const packet = [0x43, 0x97, 0x00, 0x10, 0x01, 0x3f];

	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];
	let col;

	if (overrideColor) {
		col = hexToRgb(overrideColor);
	} else if (LightingMode == 'Forced') {
		col = hexToRgb(forcedColor);
	} else {
		col = leds.color(iX, iY);
	}

	packet[0x17] = col[0];
	packet[0x18] = col[1];
	packet[0x19] = col[2];

	hid.write(packet, 30);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
