import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-rog-throne-qi-stand',
	name: 'Asus ROG Throne',
	vendor: 'asus',
	kind: 'mousepad',
	usb: [
		{ vid: 0x0b05, pid: 0x18c5 },
		{ vid: 0x0b05, pid: 0x18d9 },
	],
	grid: [5, 7],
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

export function init(): void {}

const vLedNames = [
	'Led 1',
	'Led 2',
	'Led 3',
	'Led 4',
	'Led 5',
	'Led 6',
	'Led 7',
	'Led 8',
	'Led 9',
	'Led 10',
	'Led 11',
	'Led 12',
	'Led 13',
	'Led 14',
	'Led 15',
	'Led 16',
	'Led 17',
	'Led 18',
];
const vLedPositions = [
	[0, 0],
	[0, 1],
	[0, 2],
	[0, 3],
	[0, 4],
	[0, 5],
	[0, 6],
	[1, 6],
	[2, 6],
	[3, 6],
	[4, 6],
	[4, 5],
	[4, 4],
	[4, 3],
	[4, 2],
	[4, 1],
	[4, 0],
	[3, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function render(): void {
	sendColors();
}

export function shutdown() {}

function grabColors(shutdown = false) {
	const rgbdata: any[] = [];

	for (let iIdx = 0; iIdx < 18; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iLedIdx = iIdx * 4;
		rgbdata[iLedIdx] = 0x00;
		rgbdata[iLedIdx + 1] = color[0];
		rgbdata[iLedIdx + 2] = color[1];
		rgbdata[iLedIdx + 3] = color[2];
	}

	return rgbdata;
}

function sendColors() {
	const rgbdata = grabColors();

	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0xc0;
	packet[2] = 0x81;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet = packet.concat(rgbdata.splice(0, 60));
	hid.write(packet, 65);

	packet = [];
	packet[0] = 0x00;
	packet[1] = 0xc0;
	packet[2] = 0x81;
	packet[3] = 0x01;
	packet[4] = 0x00;
	packet = packet.concat(rgbdata.splice(0, 12));
	hid.write(packet, 65);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
