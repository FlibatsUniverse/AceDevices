import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'srgbmods-net/srgbmods-lc-v1',
	name: 'SRGBmods LED Controller v1',
	vendor: 'srgbmods-net',
	kind: 'keyboard',
	usb: [{ vid: 0x16d0, pid: 0x1205 }],
	grid: [1, 1],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			group: 'lighting',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#000000',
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
			default: '#FF0000',
		},
		{
			property: 'ColorCompression_enable',
			group: '',
			label: 'Enable Color Compression (reduces color spectrum & raises frame rate)',
			type: 'boolean',
			default: 'false',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
		{
			property: 'StatusLED_enable',
			group: '',
			label: 'Enable Onboard Status LED',
			type: 'boolean',
			default: 'false',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
		{
			property: 'HWL_enable',
			group: '',
			label: 'Enable Hardware Lighting',
			type: 'boolean',
			default: 'false',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
		{
			property: 'HWL_effectMode',
			group: '',
			label: 'Hardware Lighting Effect',
			type: 'combobox',
			values: ['Rainbow Wave', 'Rainbow Cycle', 'Solid Color', 'Breathing Color'],
			default: 'Rainbow Wave',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
		{
			property: 'HWL_return',
			group: '',
			label: 'Enable returning to Hardware Lighting when not controlled by Ace',
			type: 'boolean',
			default: 'false',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
		{
			property: 'HWL_returnafter',
			group: '',
			label: 'Return to Hardware Lighting after selected amount seconds',
			step: '1',
			type: 'number',
			min: '1',
			max: '60',
			default: '10',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
		{
			property: 'HWL_effectSpeed',
			group: '',
			label: 'Speed of Hardware Lighting Effect',
			step: '1',
			type: 'number',
			min: '1',
			max: '20',
			default: '6',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
		{
			property: 'HWL_color',
			group: '',
			label: 'Select color for Solid & Breathing Effect',
			min: '0',
			max: '360',
			type: 'color',
			default: '#800080',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
		{
			property: 'HWL_brightness',
			group: '',
			label: 'Hardware Lighting Brightness',
			step: '1',
			type: 'number',
			min: '10',
			max: '255',
			default: '127',
			tooltip: 'Changes are applied after 3sec, but ONLY when the device is ENABLED!',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let ColorCompression_enable: any;
declare let StatusLED_enable: any;
declare let HWL_enable: any;
declare let HWL_effectMode: any;
declare let HWL_return: any;
declare let HWL_returnafter: any;
declare let HWL_effectSpeed: any;
declare let HWL_color: any;
declare let HWL_brightness: any;

export function subdeviceController() {
	return true;
}

export function deviceMessages() {
	return [
		{
			property: 'Hardware Ligthing',
			message: 'Hardware Ligthing',
			tooltip: 'Changes to Hardware Lighting are applied after 3sec, but ONLY when the device is ENABLED!',
		},
	];
}

const DeviceMaxLedLimit = 800;
const ChannelArray = [['Channel 1', DeviceMaxLedLimit]];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

const PluginVersion = '1.2.5';

const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];
const MaxLedsInPacket = 20;

let lastHWLchange = 0;
let HWLupdateRequested = false;

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	SetupChannels();
	requestFirmwareVersion();
}

function compareFirmwareVersion() {
	const firmwarePacket = hid.read([0x00], 4, 10);
	const FirmwareVersion = firmwarePacket[1] + '.' + firmwarePacket[2] + '.' + firmwarePacket[3];
	log('SRGBmods LC v1 Firmware version: ' + FirmwareVersion);
	log('SRGBmods LC v1 Plugin version:   ' + PluginVersion);

	if (FirmwareVersion !== PluginVersion) {
		log('Firmware <-> Plugin version mismatch! Make sure to use matching versions!');
		host.notify(
			`Firmware ${FirmwareVersion} <-> Plugin ${PluginVersion} version mismatch!`,
			`Make sure to use matching versions!`,
			0,
		);
	}
}

function requestFirmwareVersion() {
	const packet = [0x00, 0x00, 0x00, 0x00, 0xcc];
	hid.write(packet, 65);
	compareFirmwareVersion();
}

export function render(): void {
	for (let i = 0; i < ChannelArray.length; i++) {
		SendChannel(i);
	}

	if (HWLupdateRequested == true) {
		const currentTime = Date.now();

		if (currentTime - lastHWLchange >= 3000) {
			updateHWLsettings();
		}
	}
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		for (let i = 0; i < ChannelArray.length; i++) {
			SendChannel(i, '#000000');
		}
	} else {
		for (let i = 0; i < ChannelArray.length; i++) {
			SendChannel(i, shutdownColor);
		}
	}
}

function SendChannel(Channel?: any, overrideColor?: any) {
	const componentChannel = leds.channel(ChannelArray[Channel][0]);
	let ChannelLedCount =
		componentChannel.ledCount > ChannelArray[Channel][1] ? ChannelArray[Channel][1] : componentChannel.ledCount;

	let RGBData: any[] = [];

	const multiplier = ColorCompression_enable ? 2 : 1;
	const compressedRGB: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline');
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 512;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = componentChannel.getColors('Inline');
	}

	if (ColorCompression_enable) {
		for (let runCount = 0; runCount < (ChannelLedCount * 3) / multiplier; runCount++) {
			compressedRGB[runCount * 3] =
				((RGBData[runCount * 6] & 0xff) >> 4) | ((((RGBData[runCount * 6 + 1] & 0xff) >> 4) & 0xff) << 4);
			compressedRGB[runCount * 3 + 1] =
				((RGBData[runCount * 6 + 2] & 0xff) >> 4) | ((((RGBData[runCount * 6 + 3] & 0xff) >> 4) & 0xff) << 4);
			compressedRGB[runCount * 3 + 2] =
				((RGBData[runCount * 6 + 4] & 0xff) >> 4) | ((((RGBData[runCount * 6 + 5] & 0xff) >> 4) & 0xff) << 4);
		}
	}

	const NumPackets = Math.ceil(ChannelLedCount / MaxLedsInPacket / multiplier);

	for (let CurrPacket = 1; CurrPacket <= NumPackets; CurrPacket++) {
		let packet = [0x00, CurrPacket, NumPackets, 0x00, 0xaa];
		packet = packet.concat(ColorCompression_enable ? compressedRGB.splice(0, 60) : RGBData.splice(0, 60));
		hid.write(packet, 65);
	}
}

export function onColorCompression_enableChanged() {
	HWL_setting_updated();
}
export function onStatusLED_enableChanged() {
	HWL_setting_updated();
}
export function onHWL_enableChanged() {
	HWL_setting_updated();
}
export function onHWL_effectModeChanged() {
	HWL_setting_updated();
}
export function onHWL_returnChanged() {
	HWL_setting_updated();
}
export function onHWL_returnafterChanged() {
	HWL_setting_updated();
}
export function onHWL_effectSpeedChanged() {
	HWL_setting_updated();
}
export function onHWL_colorChanged() {
	HWL_setting_updated();
}
export function onHWL_brightnessChanged() {
	HWL_setting_updated();
}

function HWL_setting_updated() {
	lastHWLchange = Date.now();
	HWLupdateRequested = true;
}

function updateHWLsettings() {
	if (HWLupdateRequested == true) {
		HWLupdateRequested = false;

		const hwlenable = HWL_enable == true ? 0x01 : 0x00;
		let hwleffectMode;

		if (HWL_effectMode == 'Rainbow Wave') {
			hwleffectMode = 1;
		} else if (HWL_effectMode == 'Rainbow Cycle') {
			hwleffectMode = 2;
		} else if (HWL_effectMode == 'Solid Color') {
			hwleffectMode = 3;
		} else if (HWL_effectMode == 'Breathing Color') {
			hwleffectMode = 4;
		}
		const hwlreturn = HWL_return == true ? 0x01 : 0x00;
		const hwlcolor = hexToRgb(HWL_color);
		const statusledenable = StatusLED_enable == true ? 0x01 : 0x00;
		const colorcompressionenable = ColorCompression_enable == true ? 0x01 : 0x00;

		const packet = [
			0x00,
			0x00,
			0x00,
			0x00,
			0xbb,
			hwlenable,
			hwlreturn,
			HWL_returnafter,
			hwleffectMode,
			HWL_effectSpeed,
			HWL_brightness,
			hwlcolor[0],
			hwlcolor[1],
			hwlcolor[2],
			statusledenable,
			colorcompressionenable,
		];
		hid.write(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
