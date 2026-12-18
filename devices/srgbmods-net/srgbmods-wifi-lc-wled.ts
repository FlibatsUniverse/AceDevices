export const manifest: Manifest = {
	id: 'srgbmods-net/srgbmods-wifi-lc-wled',
	name: 'SRGBmods Wifi LC - WLED',
	vendor: 'srgbmods-net',
	kind: 'controller',
	usb: [{ vid: 0x16d0, pid: 0x113b }],
	grid: [1, 1],
	conflicts: [],
	controls: [
		{
			property: 'ColorCompression_enable',
			group: '',
			label: 'Enable Color Compression (reduces color spectrum & raises frame rate)',
			type: 'boolean',
			default: 'false',
			tooltip: 'Not suitable for low brightness or fast effects!',
		},
		{
			property: 'shutdownColor',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#000000',
		},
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
	],
};

declare let ColorCompression_enable: any;
declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 800;
const ChannelArray = [
	['Channel 1', 200],
	['Channel 2', 200],
	['Channel 3', 200],
	['Channel 4', 200],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

const PluginVersion = '1.1.0';

const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];
const MaxLedsInPacket = 20;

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
	log('SRGBmods Wifi LC Firmware version: ' + FirmwareVersion);
	log('SRGBmods Wifi LC Plugin version:   ' + PluginVersion);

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

	const multiplier = ColorCompression_enable ? 2 : 1;
	const compressedRGB: any[] = [];

	let RGBData: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline');
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 200;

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
		let packet = [0x00, CurrPacket, ColorCompression_enable ? 0xdd : 0xff, NumPackets, Channel + 1];
		packet = packet.concat(ColorCompression_enable ? compressedRGB.splice(0, 60) : RGBData.splice(0, 60));
		hid.write(packet, 65);
	}
}

export function render(): void {
	for (let i = 0; i < ChannelArray.length; i++) {
		SendChannel(i);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
