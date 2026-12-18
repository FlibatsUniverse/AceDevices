export const manifest: Manifest = {
	id: 'coolermaster/cooler-master-a-rgb-led-small-controller',
	name: 'Cooler Master A-RGB LED Small Controller',
	vendor: 'coolermaster',
	kind: 'cooler',
	usb: [{ vid: 0x2516, pid: 0x1000 }],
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

export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 48;
const ChannelArray = [['Channel 1', 48]];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	hid.write([0x00, 0x80, 0x01, 0x01, 0x02, 0x02], 65);
	SetupChannels();
}

export function render(): void {
	SendChannel(0);
}

export function shutdown() {
	SendChannel(0, true);
}

function SendChannel(Channel?: any, shutdown = false) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).ledCount;
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (shutdown) {
		RGBData = leds.colorArray(shutdownColor, ChannelLedCount, 'Inline');
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 48;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline');
	}

	for (let Packets = 0; Packets <= 4; Packets++) {
		let packet: any[] = [];
		packet[0] = 0x00;

		if (Packets == 0) {
			packet[1] = Packets;
			packet[2] = 0x07;
			packet[3] = 0x00;
			packet[4] = 0x60;
			packet = packet.concat(RGBData.splice(0, 60));
		} else {
			packet[1] = Packets == 4 ? 0x84 : Packets;
			packet = packet.concat(RGBData.splice(0, 63));
		}

		hid.write(packet, 65);
	}

	hid.pause(10);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
