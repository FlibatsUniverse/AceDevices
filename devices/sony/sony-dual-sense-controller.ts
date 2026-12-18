import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'sony/sony-dual-sense-controller',
	name: 'Sony Dualsense Controller',
	vendor: 'sony',
	kind: 'controller',
	usb: [{ vid: 0x054c, pid: 0x0ce6 }],
	grid: [7, 7],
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
		{
			property: 'LIntensity',
			group: '',
			label: 'Left Trigger Intensity',
			step: '1',
			type: 'number',
			min: '0',
			max: '100',
			default: '0',
		},
		{
			property: 'RIntensity',
			group: '',
			label: 'Right Trigger Intensity',
			step: '1',
			type: 'number',
			min: '0',
			max: '100',
			default: '0',
		},
		{
			property: 'HapticsControl',
			group: '',
			label: 'Haptics Control',
			type: 'boolean',
			default: 'false',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let LIntensity: any;
declare let RIntensity: any;
declare let HapticsControl: any;

const vKeys = [0];
const vLedNames = ['LED'];
const vLedPositions = [[1, 0]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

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
	const packet = [0x02, 0xfc, 0xd7, 0x44, 0x40, 0x7c, 0x02, 0x00];

	packet[11] = HapticsControl;
	packet[13] = RIntensity;
	packet[14] = RIntensity;
	packet[15] = RIntensity;
	packet[16] = RIntensity;
	packet[17] = RIntensity;
	packet[18] = RIntensity;
	packet[21] = RIntensity;
	packet[22] = HapticsControl;

	packet[24] = LIntensity;
	packet[25] = LIntensity;
	packet[26] = LIntensity;
	packet[27] = LIntensity;
	packet[28] = LIntensity;
	packet[29] = LIntensity;
	packet[32] = LIntensity;
	packet[38] = 0x05;
	packet[39] = 0x03;
	packet[42] = 0x02;
	packet[44] = 0x00;

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode == 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		packet[45] = col[0];
		packet[46] = col[1];
		packet[47] = col[2];
	}

	hid.write(packet, 48);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}
