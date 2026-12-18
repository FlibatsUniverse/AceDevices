import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'alienware/alienware-aw3423dw',
	name: 'Alienware AW3423DW',
	vendor: 'alienware',
	kind: 'monitor',
	usb: [{ vid: 0x187c, pid: 0x100b }],
	grid: [17, 5],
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

const vLedIDs = [1, 2, 4, 8];

const vLedNames = ['Middle', 'Back_Big', 'Back_Logo', 'Switch'];

const vLedPositions = [
	[8, 0],
	[8, 4],
	[13, 4],
	[16, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	const packet: any[] = [];
	packet[1] = 0x92;
	packet[2] = 0x37;
	packet[3] = 0x05;
	packet[4] = 0x00;
	packet[5] = 0x51;
	packet[6] = 0x82;
	packet[7] = 0xd0;
	packet[8] = 0xf4;
	packet[9] = 0x99;
	hid.write(packet, 65);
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

function sendColors(overrideColor?: any) {
	const packet = new Array(65).fill(0xff);

	packet[1] = 0x92;
	packet[2] = 0x37;
	packet[3] = 0x0a;
	packet[4] = 0x00;
	packet[5] = 0x51;
	packet[6] = 0x87;
	packet[7] = 0xd0;
	packet[8] = 0x04;

	for (let idx = 0; idx < vLedIDs.length; idx++) {
		const iPxX = vLedPositions[idx][0];
		const iPxY = vLedPositions[idx][1];
		const iLed = vLedIDs[idx];
		var color;

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		packet[9] = iLed;
		packet[10] = color[0];
		packet[11] = color[1];
		packet[12] = color[2];
		packet[13] = 0x23;
		packet[14] = 0xb8;

		hid.write(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return (
		(endpoint.interface === -1 || endpoint.interface === 0) &&
		endpoint.usage === 0x0001 &&
		endpoint.usage_page === 0xff00
	);
}
