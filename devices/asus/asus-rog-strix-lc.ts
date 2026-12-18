import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-rog-strix-lc',
	name: 'ASUS ROG Strix LC',
	vendor: 'asus',
	kind: 'keyboard',
	usb: [{ vid: 0x0b05, pid: 0x879e }],
	grid: [4, 4],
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

const vLedNames = ['Led 1', 'Led 2', 'Led 3', 'Led 4'];
const vLedPositions = [
	[0, 2],
	[1, 2],
	[2, 2],
	[3, 2],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	setDirectMode();
}

function SendColors(shutdown = false) {
	let TotalLedCount = 0;
	const RGBdata: any[] = [];

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		RGBdata[iIdx * 3] = col[0];
		RGBdata[iIdx * 3 + 1] = col[1];
		RGBdata[iIdx * 3 + 2] = col[2];
		TotalLedCount += 1;
	}

	sendDirectPacket(0, 0, TotalLedCount, RGBdata.splice(0, TotalLedCount * 3), false);
}

export function render(): void {
	SendColors();
}

function sendDirectPacket(channel?: any, start?: any, count?: any, data?: any, apply?: any) {
	let packet: any[] = [];
	packet[0] = 0xec;
	packet[1] = 0x40;
	packet[2] = apply ? 0x80 | channel : channel;
	packet[3] = start;
	packet[4] = count;
	packet = packet.concat(data);

	hid.write(packet, 65);
}

function setDirectMode() {
	const packet = [0xec, 0x3b, 0x00, 0xff];
	hid.write(packet, 65);
}

export function shutdown() {}

export function match(endpoint: HidEndpoint) {
	return (endpoint.interface === -1 || endpoint.interface === 0) && endpoint.usage === 0x0001;
}
