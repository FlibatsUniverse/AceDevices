import { writeHex } from '../../lib/hex';

export const manifest: Manifest = {
	id: 'asus/asus-motherboard-argb-controller',
	name: 'ASUS Aura ARGB Header Controller',
	vendor: 'asus',
	kind: 'motherboard',
	usb: [
		{ vid: 0x0b05, pid: 0x18a3 },
		{ vid: 0x0b05, pid: 0x18a5 },
		{ vid: 0x0b05, pid: 0x1867 },
		{ vid: 0x0b05, pid: 0x1872 },
	],
	grid: [15, 1],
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

const ChannelArray = [
	['Channel 1', 120],
	['Channel 2', 120],
	['Channel 3', 120],
	['Channel 4', 120],
	['Channel 5', 120],
];

let channelCount = 0;

const vLedNames: any[] = [];
const vLedPositions: any[] = [];
export function ledNames() {
	return vLedNames;
}
export function subdeviceController() {
	return true;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	SetMotherboardName();

	RequestConfig();

	for (let channel = 0; channel < channelCount; channel++) {
		leds.addChannel(ChannelArray[channel][0], ChannelArray[channel][1]);
	}

	for (let channel = 0; channel < channelCount + 1; channel++) {
		sendChannelStart(channel);
	}

	leds.setLimit(120 * channelCount);
}

function SetMotherboardName() {
	const MotherboardName = host.motherboardName();

	if (MotherboardName != 'Unknown') {
		host.setName(`Asus ${MotherboardName} ARGB Headers`);
	}
}

function Sendchannel(Channel?: any, shutdown = false) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 40;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else if (shutdown) {
		RGBData = leds.colorArray(shutdownColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline');
	}

	let ledsSent = 0;
	ChannelLedCount = ChannelLedCount >= 120 ? 120 : ChannelLedCount;

	while (ChannelLedCount > 0) {
		const ledsToSend = ChannelLedCount >= 20 ? 20 : ChannelLedCount;
		ChannelLedCount -= ledsToSend;
		sendDirectPacket(Channel, ledsSent, ledsToSend, RGBData.splice(0, ledsToSend * 3));
		ledsSent += ledsToSend;
	}

	sendDirectApply(Channel);
}

export function render(): void {
	for (let channel = 0; channel < channelCount; channel++) {
		Sendchannel(channel);
	}
}

function sendDirectPacket(channel?: any, start?: any, count?: any, data?: any) {
	let packet: any[] = [];
	packet[0] = 0xec;
	packet[1] = 0x40;
	packet[2] = channel;
	packet[3] = start;
	packet[4] = count;
	packet = packet.concat(data);

	hid.write(packet, 65);
}

function sendDirectApply(channel?: any) {
	const packet: any[] = [];
	packet[0] = 0xec;
	packet[1] = 0x40;
	packet[2] = 0x80 | channel;
	hid.write(packet, 65);
}

function sendChannelStart(channel?: any) {
	const packet = [0xec, 0x3b, channel, 0x00, 0xff];
	log(packet);
	hid.write(packet, 65);
}

let config = [0xec, 0xb0];

function RequestConfig() {
	writeHex(`EC B0`, 65);

	config = hid.read(config, 65);
	log('Config Table', { toFile: true });

	for (let i = 0; i < config.length; i += 8) {
		log(config.slice(i, i + 8), { toFile: true });
	}

	channelCount = 2;
	log(`ARGB channel Count ${channelCount} `);
}

export function shutdown() {}

export function match(endpoint: HidEndpoint) {
	return Number(endpoint.interface === 2) | -1;
}
