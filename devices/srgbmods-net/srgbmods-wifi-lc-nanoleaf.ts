export const manifest: Manifest = {
	id: 'srgbmods-net/srgbmods-wifi-lc-nanoleaf',
	name: 'SRGBmods Wifi LC - Nanoleaf',
	vendor: 'srgbmods-net',
	kind: 'controller',
	usb: [{ vid: 0x16d0, pid: 0x1176 }],
	grid: [1, 1],
	conflicts: [],
	controls: [
		{
			property: 'UpdateRate',
			label: 'Update rate',
			type: 'combobox',
			values: ['10fps', '30fps'],
			default: '10fps',
			tooltip: 'Not all Nanoleaf panels support more than 10fps!',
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

declare let UpdateRate: any;
declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 100;
const ChannelArray = [['Nanoleaf Panels', DeviceMaxLedLimit]];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);
	leds.addChannel(ChannelArray[0][0], ChannelArray[0][1]);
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

export function render(): void {
	SendChannel(0);
	hid.pause(UpdateRate == '10fps' ? 75 : 1);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		SendChannel(0, '#000000');
	} else {
		SendChannel(0, shutdownColor);
	}
}

function SendChannel(Channel?: any, overrideColor?: any) {
	const componentChannel = leds.channel(ChannelArray[Channel][0]);
	let ChannelLedCount =
		componentChannel.ledCount > ChannelArray[Channel][1] ? ChannelArray[Channel][1] : componentChannel.ledCount;

	let RGBData: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline');
	} else if (LightingMode == 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 40;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = componentChannel.getColors('Inline');
	}

	const NumPackets = Math.ceil(ChannelLedCount / MaxLedsInPacket);

	for (let CurrPacket = 1; CurrPacket <= NumPackets; CurrPacket++) {
		let packet = [0x00, CurrPacket, 0xee, NumPackets, 0x01];
		packet = packet.concat(RGBData.splice(0, 60));
		hid.write(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
