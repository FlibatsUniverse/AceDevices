export const manifest: Manifest = {
	id: 'nzxt/vertagear-rgb-led-upgrade-kits',
	name: 'Vertagear RGB LED Upgrade Kits',
	vendor: 'nzxt',
	kind: 'controller',
	usb: [{ vid: 0x1e71, pid: 0x2004 }],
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

const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 80;

const ChannelArray = [
	['Top Kit', 40],
	['Bottom Kit', 40],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}
export function init(): void {
	SetupChannels();
}

export function render(): void {
	SendChannel(0);
	SendChannel(1);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		SendChannel(0, '#000000');
		SendChannel(1, '#000000');
	} else {
		SendChannel(0, shutdownColor);
		SendChannel(1, shutdownColor);
	}
}

function StreamLightingPacketChanneled(packetNumber?: any, count?: any, data?: any, channel?: any) {
	const packet = [0x22, 0x10 | packetNumber, 0x01 << channel, 0x00];
	packet.push(...data);
	hid.write(packet, 64);
	hid.read(packet, 64);
}

function SubmitLightingColors(channel?: any) {
	const packet = [
		0x22,
		0xa0,
		1 << channel,
		0x00,
		0x01,
		0x00,
		0x00,
		0x0a,
		0x00,
		0x00,
		0x80,
		0x00,
		0x32,
		0x00,
		0x00,
		0x01,
	];
	hid.write(packet, 64);
	hid.read(packet, 64);
}

function SendChannel(Channel?: any, overrideColor?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline', 'GRB');
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', 'GRB');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 40;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', 'GRB');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', 'GRB');
	}

	let packetNumber = 0;
	ChannelLedCount = ChannelLedCount >= 120 ? 120 : ChannelLedCount;

	while (ChannelLedCount > 0) {
		const ledsToSend = ChannelLedCount >= 20 ? 20 : ChannelLedCount;
		StreamLightingPacketChanneled(packetNumber, ledsToSend, RGBData.splice(0, ledsToSend * 3), Channel);

		packetNumber += 1;
		ChannelLedCount -= ledsToSend;
	}

	SubmitLightingColors(Channel);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
