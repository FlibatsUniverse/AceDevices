import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'hyperx/hyperx-puslefire-haste-wireless-mouse',
	name: 'HyperX Pulsefire Haste Wireless',
	vendor: 'hyperx',
	kind: 'mouse',
	usb: [
		{ vid: 0x03f0, pid: 0x048e },
		{ vid: 0x03f0, pid: 0x028e },
	],
	grid: [3, 3],
	conflicts: ['NGenuity2.exe'],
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
			max: '16000',
			default: '400',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
			default: '800',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
			default: '1600',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
			default: '2400',
		},
		{
			property: 'dpi5',
			group: 'mouse',
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '16000',
			default: '3200',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let DpiControl: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;
declare let dpi5: any;

const vLedNames = ['Scroll'];

const vLedPositions = [[1, 0]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	let packet = [0x00, 0x04, 0x05];
	packet[9] = 0x01;

	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x04, 0x66];
	packet[9] = 0x01;

	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x04, 0x67];
	packet[9] = 0x01;

	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	if (DpiControl) {
		setDpi();
	}

	packet = [0x00, 0x04, 0x02];
	packet[63] = 0xaa;
	packet[64] = 0x55;
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x04, 0x77];
	packet[13] = 0x01;

	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x03];
	packet[63] = 0xaa;
	packet[64] = 0x55;
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x04, 0x02];
	packet[63] = 0xaa;
	packet[64] = 0x55;
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x04, 0x51];
	packet[9] = 0x01;

	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x00, 0x00];
	hid.sendReport(packet, 65);

	packet[63] = 0xaa;
	packet[64] = 0x55;
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x04, 0x02];
	packet[63] = 0xaa;
	packet[64] = 0x55;
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x04, 0x65];
	packet[9] = 0x07;

	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);

	packet = [0x00, 0x00, 0x00];
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
	hid.sendReport(packet, 65);

	packet = [0x00, 0x04, 0x02];
	packet[63] = 0xaa;
	packet[64] = 0x55;
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
}

export function render(): void {
	colorPrimer();
	sendColors();

	const packet = [0x00, 0x00, 0x00];
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
}

export function shutdown() {
	sendColors(true);
}

function colorPrimer() {
	const packet = [0x00, 0x04, 0xf2, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x02];
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
}

function sendColors(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;

	packet[1] = 0x81;

	const iPxX = vLedPositions[0][0];
	const iPxY = vLedPositions[0][1];
	let color;

	if (shutdown) {
		color = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iPxX, iPxY);
	}

	packet[2] = color[0];
	packet[3] = color[1];
	packet[4] = color[2];
	packet[9] = 0x02;
	hid.sendReport(packet, 65);
	hid.getReport([0x00], 65);
}

function setDpi() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x03;
	packet[13] = 0xff;
	packet[18] = 0x1f;
	packet[21] = Math.round(dpi1 + 100 / 100);
	packet[23] = Math.round(dpi2 + 100 / 100);
	packet[25] = Math.round(dpi3 + 100 / 100);
	packet[27] = Math.round(dpi4 + 100 / 100);
	packet[29] = Math.round(dpi5 + 100 / 100);
	packet[33] = 0x00;
	packet[37] = 0x00;
	packet[41] = 0x00;
	packet[45] = 0x00;
	packet[49] = 0x00;
	packet[63] = 0xaa;
	packet[64] = 0x55;

	hid.sendReport(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}
