import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'sony/sony-dualshock-4-controller-wired',
	name: 'Sony Dualshock 4',
	vendor: 'sony',
	kind: 'controller',
	usb: [
		{ vid: 0x054c, pid: 0x05c4 },
		{ vid: 0x054c, pid: 0x09cc },
	],
	grid: [3, 3],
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

const vLedNames = ['Light Bar'];

const vLedPositions = [[1, 1]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

export function render(): void {
	sendColors();
	hid.pause(1);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendColors(shutdownColor);
	}
}

function sendColors(overrideColor?: any) {
	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];

	let color;

	if (overrideColor) {
		color = hexToRgb(overrideColor);
	} else if (LightingMode === 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iX, iY);
	}
	const packet = [0x05, 0x07, 0x00, 0x00, 0x00, 0x00, color[0], color[1], color[2]];

	hid.write(packet, 32);
}

export function match(endpoint: HidEndpoint) {
	return (
		((endpoint.interface === -1 || endpoint.interface === 0) && hid.productId() === 0x05c4) ||
		(endpoint.interface === 3 && hid.productId() === 0x09cc)
	);
}
