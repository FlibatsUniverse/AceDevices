import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-aura-terminal-controller',
	name: 'Asus Aura Terminal',
	vendor: 'asus',
	kind: 'motherboard',
	usb: [{ vid: 0x0b05, pid: 0x1889 }],
	grid: [5, 5],
	conflicts: ['LightingService.exe'],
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
			property: 'RGBconfig0',
			group: 'lighting',
			label: 'RGB Header Channel 1',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'RGB',
		},
		{
			property: 'RGBconfig1',
			group: 'lighting',
			label: 'RGB Header Channel 2',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'RGB',
		},
		{
			property: 'RGBconfig2',
			group: 'lighting',
			label: 'RGB Header Channel 3',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'RGB',
		},
		{
			property: 'RGBconfig3',
			group: 'lighting',
			label: 'RGB Header Channel 4',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'RGB',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let RGBconfig0: any;
declare let RGBconfig1: any;
declare let RGBconfig2: any;
declare let RGBconfig3: any;

export function subdeviceController() {
	return true;
}

const DeviceLedLimit = 210;

const ChannelArray = [
	['Channel 1', 90],
	['Channel 2', 90],
	['Channel 3', 90],
	['Channel 4', 90],
];

const RGBConfigs = {
	RGB: [0, 1, 2],
	RBG: [0, 2, 1],
	BGR: [2, 1, 0],
	BRG: [2, 0, 1],
	GBR: [1, 2, 0],
	GRB: [1, 0, 2],
};

const vLedNames = ['Logo'];
const vLedPositions = [[2, 2]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	SetupChannels();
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

function SetupChannels() {
	for (let i = 0; i < 5; i++) {
		hid.write([0xec, 0x3b, i, 0x00, 0xff], 65);
	}

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}

	leds.setLimit(DeviceLedLimit);
}

function sendColors(overrideColor?: any) {
	for (let i = 0; i < ChannelArray.length; i++) {
		const RGBData = grabRGBData(i, overrideColor);
		const LedCountChannel = leds.channel(ChannelArray[i][0]).LedCount();
		let LedCount = Math.min(LedCountChannel, DeviceLedLimit);
		let ledsSent = 0;

		if (!RGBData.length) {
			continue;
		}

		while (LedCount > 0) {
			const ledsToSend = Math.min(LedCount, 20);
			LedCount -= ledsToSend;
			hid.write([0xec, 0x40, i, ledsSent, ledsToSend].concat(RGBData.splice(0, ledsToSend * 3)), 65);
			ledsSent += ledsToSend;
		}

		hid.write([0xec, 0x40, 128 + i], 65);
	}

	const iX = vLedPositions[0][0];
	const iY = vLedPositions[0][1];
	let color;

	if (overrideColor) {
		color = hexToRgb(overrideColor);
	} else if (LightingMode == 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iX, iY);
	}

	hid.write([0xec, 0x40, 0x04, 0x00, 0x01, color[0], color[1], color[2]], 65);
	hid.write([0xec, 0x40, 0x84], 65);
}

function grabRGBData(Channel?: any, overrideColor?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);
	let RGBData: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline', RGBConfigs['RGBconfig' + Channel]);
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', RGBConfigs['RGBconfig' + Channel]);
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = ChannelArray[Channel][1];

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', RGBConfigs['RGBconfig' + Channel]);
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', RGBConfigs['RGBconfig' + Channel]);
	}

	return RGBData;
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
