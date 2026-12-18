import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/arctis-nova-3',
	name: 'SteelSeries Arctis Nova 3',
	vendor: 'steelseries',
	kind: 'headset',
	usb: [{ vid: 0x1038, pid: 0x12ec }],
	grid: [2, 1],
	steady: true,
	interval: 1000,
	conflicts: ['SteelSeriesGGClient.exe', 'SteelSeriesEngine.exe'],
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

const REPORT_ID = 0x06;
const EFFECT_LENGTH = 521;
const COMMAND_LENGTH = 64;

const names = ['Right Ear Cup', 'Left Ear Cup'];
const positions = [
	[1, 0],
	[0, 0],
];

function zoneColor(zone?: any, shutdown?: any) {
	if (shutdown) {
		return hexToRgb(shutdownColor);
	}

	if (LightingMode === 'Forced') {
		return hexToRgb(forcedColor);
	}

	return leds.color(positions[zone][0], positions[zone][1]);
}

function setZone(zone?: any, color?: any) {
	const right = zone === 0;

	const effect = new Array(EFFECT_LENGTH).fill(0);
	effect[0x00] = REPORT_ID;
	effect[0x01] = 0xaa;
	effect[0x02] = right ? 1 : 0;
	effect[0x0d] = 0x98;
	effect[0x0e] = 0x3a;
	effect[0x15] = 0x55;
	effect[0x17] = 0x96;
	effect[0x1d] = 0x01;
	effect[0x25] = 0x02;
	effect[0x2d] = color[0];
	effect[0x2e] = color[1];
	effect[0x2f] = color[2];
	effect[0x30] = 0xff;
	hid.write(effect, EFFECT_LENGTH);

	const select = new Array(COMMAND_LENGTH).fill(0);
	select[0x00] = REPORT_ID;
	select[0x01] = 0xa5;
	select[0x02] = right ? 0x02 : 0x01;
	select[0x03] = 0x0a;
	hid.write(select, COMMAND_LENGTH);

	const apply = new Array(COMMAND_LENGTH).fill(0);
	apply[0x00] = REPORT_ID;
	apply[0x01] = right ? 0x09 : 0xa3;
	hid.write(apply, COMMAND_LENGTH);
}

function sendColors(shutdown = false) {
	for (let zone = 0; zone < positions.length; zone++) {
		setZone(zone, zoneColor(zone, shutdown));
	}
}

export function ledNames() {
	return names;
}

export function ledPositions() {
	return positions;
}

export function init(): void {}

export function render(): void {
	sendColors();
}

export function shutdown() {
	sendColors(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 4 && endpoint.usage_page === 0xffc0;
}
