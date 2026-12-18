import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'fnatic/fnatic-streak60-keyboard',
	name: 'Fnatic STREAK65',
	vendor: 'fnatic',
	kind: 'keyboard',
	usb: [{ vid: 0x2f0e, pid: 0x0105 }],
	grid: [10, 3],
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

export function deviceMessages() {
	return [
		{
			property: 'Limited Functionality',
			message: 'Limited Functionality',
			tooltip: 'Due to firmware limitations this device is limited to Solid Colors only',
		},
	];
}

const basePacket = '00 0F 3B 00 00 00 00 00 0F 0C FF FF FF FF FF FF FF FF FF FF FF FF FF FF FF FF';
const gradientZones = ['00', '0C', '17', '22', '2D', '38', '43', '4E', '59'];

export function init(): void {}

export function shutdown() {}

const vKeyNames = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5', 'Zone 6', 'Zone 7', 'Zone 8', 'Zone 9', 'Zone 10'];
const vKeyPositions = [
	[0, 1],
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[5, 1],
	[6, 1],
	[7, 1],
	[8, 1],
	[9, 1],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function render(): void {
	if (LightingMode === 'Forced') {
		writeHex(
			`${basePacket} 01 ${forcedColor.toString(16).substring(1, 3) + ' ' + forcedColor.toString(16).substring(3, 5) + ' ' + forcedColor.toString(16).substring(5, 7)} 64`,
			65,
		);
		writeHex('00 0F 3B 00 00 39', 65);
	} else {
		let packet = basePacket + ' 0A ';

		for (let i = 0; i < 9; i++) {
			packet = packet + colorString(leds.color(i, 1)) + ' ' + gradientZones[i] + ' ';
		}

		packet = packet + colorString(leds.color(9, 1)).substring(0, 6);
		writeHex(packet, 65);
		writeHex(`00 0F 3B 00 00 39 00 00 ${colorString(leds.color(9, 1)).split(' ')[2]} 64`, 65);
	}
}

function colorString(color?: any) {
	let string = '';
	string = string + (color[0].toString(16).length > 1 ? color[0].toString(16) : '0' + color[0].toString(16)) + ' ';
	string = string + (color[0].toString(16).length > 1 ? color[1].toString(16) : '0' + color[1].toString(16)) + ' ';
	string = string + (color[0].toString(16).length > 1 ? color[2].toString(16) : '0' + color[2].toString(16));

	return string;
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
