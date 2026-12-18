import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'lenovo/lenovo-legion-5-pro-keyboard',
	name: 'Lenovo Legion 5 Pro Keyboard',
	vendor: 'lenovo',
	kind: 'laptop',
	usb: [
		{ vid: 0x048d, pid: 0xc975 },
		{ vid: 0x048d, pid: 0xc965 },
		{ vid: 0x048d, pid: 0xc955 },
	],
	grid: [4, 1],
	conflicts: [],
	controls: [
		{
			property: 'LightingMode',
			label: 'Lighting Mode',
			type: 'combobox',
			values: ['Canvas', 'Forced'],
			default: 'Canvas',
		},
		{
			property: 'forcedColor',
			label: 'Forced Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'shutDownMode',
			label: 'Shut Down Mode',
			type: 'combobox',
			values: ['Turn Off', 'Color'],
			default: 'Turn Off',
		},
		{
			property: 'shutDownColor',
			label: 'Shut Down Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#FF0000',
		},
	],
};

declare let LightingMode: any;
declare let forcedColor: any;
declare let shutDownMode: any;
declare let shutDownColor: any;

const vLedNames = ['LED1', 'LED2', 'LED3', 'LED4'];

const vLedPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	SendColorPacket();
}

export function shutdown() {
	SendColorPacket(true);
}

function SendColorPacket(shutdown = false) {
	let packet = [0xcc, 0x16, 0x01, 0x01, 0x02];

	for (let iIdx = 0; iIdx < 4; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var color;

		if (shutdown) {
			switch (shutDownMode) {
				case 'Color':
					color = hexToRgb(shutDownColor);
					break;
				case 'Turn Off':
					color = [0, 0, 0];
					break;
			}
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		packet = packet.concat(color);
	}

	hid.sendReport(packet, 33);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.usage_page === 0xff89;
}
