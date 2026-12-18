import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'corsair/corsair-hs80-rgb-wireless-gaming-headset-0x0a73',
	name: 'Corsair HS80 RGB Wireless Gaming Headset',
	vendor: 'corsair',
	kind: 'headset',
	usb: [{ vid: 0x1b1c, pid: 0x0a73 }],
	grid: [1, 2],
	conflicts: [],
	controls: [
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
			property: 'micLedMode',
			group: 'lighting',
			label: 'Microphone LED Mode',
			type: 'combobox',
			values: ['Effect', 'MicState'],
			default: 'Effect',
		},
		{
			property: 'micLedDefState',
			group: 'lighting',
			label: 'Microphone Default State',
			type: 'combobox',
			values: ['OFF', 'ON'],
			default: 'OFF',
		},
		{
			property: 'micColorOn',
			group: 'lighting',
			label: 'Microphone Color ON',
			min: '0',
			max: '360',
			type: 'color',
			default: '#33cc33',
		},
		{
			property: 'micColorOff',
			group: 'lighting',
			label: 'Microphone Color OFF',
			min: '0',
			max: '360',
			type: 'color',
			default: '#cc0000',
		},
	],
};

declare let LightingMode: any;
declare let forcedColor: any;
declare let micLedMode: any;
declare let micLedDefState: any;
declare let micColorOn: any;
declare let micColorOff: any;

function ProductId() {
	return 0x0a73;
}

let headsetMode;
let micState;

const vLedNames = ['Logo', 'Mic'];

const vLedPositions = [
	[0, 0],
	[0, 1],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

function sendColor(shutdown = false) {
	let mxPxColor;
	const packet = new Array(64).fill(0x00);

	packet[0] = 0x02;
	packet[1] = headsetMode;
	packet[2] = 0x06;
	packet[4] = 0x09;

	if (shutdown) {
		packet[2] = 0x01;
		packet[3] = 0x02;
		packet[4] = 0x00;
		hid.write(packet, 64);
	} else {
		for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
			if (iIdx == 1 && micLedMode == 'MicState') {
				mxPxColor = hexToRgb(micState == 0 ? micColorOff : micColorOn);
			} else {
				const iPxX = vLedPositions[iIdx][0];
				const iPxY = vLedPositions[iIdx][1];

				if (LightingMode === 'Forced') {
					mxPxColor = hexToRgb(forcedColor);
				} else {
					mxPxColor = leds.color(iPxX, iPxY);
				}
			}

			packet[iIdx * 2 + 8] = mxPxColor[0];
			packet[iIdx * 2 + 11] = mxPxColor[1];
			packet[iIdx * 2 + 14] = mxPxColor[2];
		}

		hid.write(packet, 64);
	}
}

export function init(): void {
	headsetMode = ProductId() == 0x0a73 ? 0x09 : 0x08;
	hid.setEndpoint(3, 0x0001, 0xff42);
	SetSoftwareMode();
}

function SetSoftwareMode() {
	micState = micLedDefState == 'ON' ? 1 : 0;

	const packet = new Array(64).fill(0x00);
	packet[0] = 0x02;
	packet[1] = headsetMode;
	packet[2] = 0x01;
	packet[3] = 0x03;
	packet[5] = 0x02;
	hid.write(packet, 64);

	packet[2] = 0x0d;
	packet[3] = 0x00;
	packet[4] = 0x01;
	packet[5] = 0x00;
	hid.write(packet, 64);

	packet[2] = 0x01;
	packet[3] = 0x02;
	packet[4] = 0x00;
	packet[5] = 0xe8;
	packet[6] = 0x03;
	hid.write(packet, 64);
}

export function render(): void {
	readDevice();
	hid.pause(1);
	sendColor();
}

function readDevice() {
	hid.setEndpoint(3, 0x0002, 0xff42);

	const packet = hid.read([0x00], 64, 3);
	hid.setEndpoint(3, 0x0001, 0xff42);

	if (
		packet[0] == 0x03 &&
		packet[1] == 0x01 &&
		packet[2] == 0x01 &&
		packet[3] == 0x10 &&
		packet[4] == 0x00 &&
		packet[5] == 0x02
	) {
		SetSoftwareMode();
	}

	if (packet[0] == 0x03 && packet[2] == 0x01 && packet[3] == 0xa6 && packet[4] == 0x00 && packet[5] == 0x00) {
		micState = 1;
	}

	if (packet[0] == 0x03 && packet[2] == 0x01 && packet[3] == 0xa6 && packet[4] == 0x00 && packet[5] == 0x01) {
		micState = 0;
	}
}

export function shutdown() {
	sendColor(true);

	const packet = new Array(64).fill(0x00);
	packet[0] = 0x02;
	packet[1] = headsetMode;
	packet[2] = 0x01;
	packet[3] = 0x03;
	packet[5] = 0x01;
	hid.write(packet, 64);
}

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 3 &&
		(endpoint.usage === 0x0001 || endpoint.usage === 0x0002) &&
		endpoint.usage_page === 0xff42
	);
}
