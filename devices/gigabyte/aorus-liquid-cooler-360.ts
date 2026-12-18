import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'gigabyte/aorus-liquid-cooler-360',
	name: 'Gigabyte Aorus Liquid Cooler 360',
	vendor: 'gigabyte',
	kind: 'cooler',
	usb: [{ vid: 0x1044, pid: 0x7a46 }],
	grid: [10, 10],
	conflicts: ['RGBFusion.exe'],
	controls: [
		{
			property: 'shutdownColor',
			group: 'lighting',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '009bde',
		},
		{
			property: 'LightingMode',
			group: 'lighting',
			label: 'Lighting Mode',
			type: 'combobox',
			values: [
				'Forced Static',
				'Static',
				'Pulse',
				'Flash',
				'Double flash',
				'Color cycle',
				'Color shift',
				'Rainbow loop',
				'Gradient',
				'Tricolor',
				'Wave',
				'Radiate',
			],
			default: 'Static',
		},
		{
			property: 'forcedColor',
			group: 'lighting',
			label: 'Forced Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '009bde',
		},
		{
			property: 'speed',
			group: 'lighting',
			label: 'Speed',
			step: '1',
			type: 'number',
			min: '0',
			max: '7',
			default: '2',
		},
		{
			property: 'tempRpmIndicator',
			group: 'lighting',
			label: 'Enable CPU Temp/RPM Indicator',
			type: 'boolean',
			default: '0',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let speed: any;
declare let tempRpmIndicator: any;

const Mode = {
	'Static': 0x01,
	'Pulse': 0x02,
	'Flash': 0x04,
	'Double flash': 0x05,
	'Color cycle': 0x03,
	'Color shift': 0x07,
	'Gradient': 0x06,
	'Rainbow loop': 0x0a,
	'Tricolor': 0x0b,
	'Wave': 0x08,
	'Radiate': 0x09,
};

const brightness = 100;

const vLedNames = [
	'Ring Led 1',
	'Ring Led 2',
	'Ring Led 3',
	'Ring Led 4',
	'Ring Led 5',
	'Ring Led 6',
	'Ring Led 7',
	'Ring Led 8',
	'Ring Led 9',
];
const vLedPositions = [
	[4, 6],
	[9, 3],
	[8, 1],
	[7, 3],
	[7, 5],
	[7, 7],
	[8, 9],
	[9, 7],
	[9, 5],
];

let currentMode: any = null;
let currentSpeed = 2;
let currentColors: any = null;

export function init(): void {
	updateStateIfRequired(false);
	updateTempRgbIndicator();
}

export function onLightingModeChanged() {
	updateStateIfRequired(false);
}

export function onspeedChanged() {
	updateStateIfRequired(false);
}

export function ontempRpmIndicatorChanged() {
	updateTempRgbIndicator();
}

export function render(): void {
	updateColorIfRequired(false);
}

export function shutdown() {
	updateStateIfRequired(true);
	updateColorIfRequired(true);
}

function updateStateIfRequired(shutdown?: any) {
	let mode = Mode[LightingMode];

	if (mode === undefined || shutdown) {
		mode = Mode.Static;
	}

	if (mode !== currentMode || speed !== currentSpeed) {
		log('Updating state: mode=' + mode + ', speed=' + speed);

		currentMode = mode;
		currentSpeed = speed;

		updateState();
	}
}

function updateState() {
	switch (currentMode) {
		case Mode['Color shift']:
			sendUpdateState(currentMode, 0x08, 0x02);
			break;
		case Mode.Tricolor:
			sendUpdateState(currentMode, 0x02, 0x00);
			sendColors(false);

			sendUpdateState(currentMode, 0x02, 0x01);

			break;
		case Mode.Gradient:
			updateGradientColor();
			break;
		case Mode.Radiate:
			sendUpdateState(currentMode, 0x00, 0x02);
			break;
		default:
			sendUpdateState(currentMode, 0x00, 0x00);

			sendUpdateState(currentMode, 0x08, 0x01);

			break;
	}

	currentColors = null;
}

function updateColorIfRequired(shutdown?: any) {
	const zoneColors = [...Array(9)].map((_, i) => getColorForLed(i, shutdown));

	if (currentColors == null || !deepArraysEquals(zoneColors, currentColors)) {
		log('Updating colors: ' + zoneColors);
		currentColors = zoneColors;
		updateColor(shutdown);
	}
}

function updateColor(shutdown?: any) {
	switch (currentMode) {
		case Mode['Color cycle']:
		case Mode['Rainbow loop']:
		case Mode.Wave:
			break;
		case Mode.Gradient:
			updateGradientColor();
			break;
		case Mode.Radiate:
			sendColors(false);
			break;
		default:
			sendColors(true);
			break;
	}
}

function sendColors(includeLogo?: any) {
	if (includeLogo) {
		sendLogoColor(currentColors[0]);
	}

	sendTwoZoneColorPacket(0, currentMode, currentColors[1], currentColors[2]);
	sendTwoZoneColorPacket(1, currentMode, currentColors[3], currentColors[4]);
	sendTwoZoneColorPacket(2, currentMode, currentColors[5], currentColors[6]);
	sendTwoZoneColorPacket(3, currentMode, currentColors[7], currentColors[8]);
}

function getColorForLed(led?: any, shutdown = false) {
	const iX = vLedPositions[led][0];
	const iY = vLedPositions[led][1];
	let col;

	if (shutdown) {
		col = hexToRgb(shutdownColor);
	} else if (LightingMode === 'Forced Static') {
		col = hexToRgb(forcedColor);
	} else {
		col = leds.color(iX, iY);
	}

	return col;
}

function sendLogoColor(col?: any) {
	const r = col[0];
	const g = col[1];
	const b = col[2];

	const packet = [0x00, 0xbc, r, g, b, 0x00, 0x00, 0x00, 0x00];
	send(packet);
}

function sendUpdateState(mode?: any, partMark1?: any, partMark2?: any) {
	const packet = [0x00, 0xc9, mode, brightness, currentSpeed, partMark1, partMark2, 0x00, 0x00];
	send(packet);
}

function sendTwoZoneColorPacket(zone?: any, mode?: any, col1?: any, col2?: any) {
	const r1 = col1[0];
	const g1 = col1[1];
	const b1 = col1[2];

	const r2 = col2[0];
	const g2 = col2[1];
	const b2 = col2[2];

	const packet = [0x00, 0xb0 + zone, mode, r1, g1, b1, r2, g2, b2];
	send(packet);
}

function updateGradientColor() {
	sendUpdateState(currentMode, 0x00, 0x00);
	sendGradientColor();
	sendUpdateState(currentMode, 0x0a, 0x00);

	sendUpdateState(currentMode, 0x00, 0x01);
	sendGradientColor();
	sendUpdateState(currentMode, 0x0a, 0x01);
}

function sendGradientColor() {
	const col = getColorForLed(1, false);

	const r = col[0];
	const g = col[1];
	const b = col[2];

	const packet = [0x00, 0xcd, r, g, b, 0x00, 0x00, 0x00, 0x00];
	send(packet);
}

function updateTempRgbIndicator() {
	if (tempRpmIndicator == 1) {
		sendEnableTempRgbIndicator();
	} else {
		sendDisableTempRgbIndicator();
	}
}

function sendEnableTempRgbIndicator() {
	log('Enabling cpu temp/rpm indicator');

	const packet = [0x00, 0xbd, 0x01, 0x05, 0x00, 0x00, 0x00, 0x00, 0xcc];
	send(packet);
}

function sendDisableTempRgbIndicator() {
	log('Disabling cpu temp/rpm indicator');

	const packet = [0x00, 0xbe, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xcc];
	send(packet);
}

function send(packet?: any) {
	log('SEND: ' + packet.slice(1).map((n) => n.toString(16)));
	hid.sendReport(packet, 9);
}

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 1 &&
		endpoint.usage === 0x0001 &&
		endpoint.usage_page === 0xff00 &&
		endpoint.collection === 0x0000
	);
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

function deepArraysEquals(a1?: any, a2?: any) {
	return a1.length == a2.length && a1.every((element, index) => arraysEquals(element, a2[index]));
}

function arraysEquals(a1?: any, a2?: any) {
	return a1.length == a2.length && a1.every((element, index) => element === a2[index]);
}
