import { razerCrc } from '../../lib/checksum';

export const manifest: Manifest = {
	id: 'razer/razer-addressable-rgb-controller',
	name: 'Razer Addressable RGB Controller',
	vendor: 'razer',
	kind: 'controller',
	usb: [{ vid: 0x1532, pid: 0x0f1f }],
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

const vLedNames: any[] = [];
const vLedPositions: any[] = [];
export function subdeviceController() {
	return true;
}
export function lacksOnBoardLeds() {
	return true;
}
const DeviceMaxLedLimit = 240;

const transactionID = 0x1f;

const ChannelArray = [
	['Channel 1', 80, 40],
	['Channel 2', 80, 40],
	['Channel 3', 80, 40],
	['Channel 4', 80, 40],
	['Channel 5', 80, 40],
	['Channel 6', 80, 40],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		const channelInfo = ChannelArray[i];

		if (channelInfo) {
			leds.addChannel(...channelInfo);
		}
	}
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	SetupChannels();
	getDeviceMode();
	channelInit();
}

export function shutdown() {
	for (let i = 0; i < 6; i++) {
		SendChannel(i, true);
	}
}

function packetSend(packet?: any, length?: any) {
	const packetToSend = packet;
	packetToSend[89] = razerCrc(packet);
	hid.sendReport(packetToSend, length);
}

function getDeviceMode() {
	hid.setEndpoint(0, 0x0001, 0x000c);

	let packet = [0x00, 0x00, transactionID, 0x00, 0x00, 0x00, 0x02, 0x00, 0x84];
	packetSend(packet, 91);

	let returnpacket = hid.getReport(packet, 91);
	returnpacket = hid.getReport(packet, 91);

	const deviceMode = returnpacket[9];
	log('Current Device Mode: ' + deviceMode);

	if (deviceMode !== 3) {
		setDeviceMode(3);
	}

	packet = [0x00, 0x00, transactionID, 0x00, 0x00, 0x00, 0x06, 0x0f, 0x02, 0x00, 0x00, 0x08, 0x03, 0x88];
	packetSend(packet, 91);
}

function setDeviceMode(mode?: any) {
	const packet = [0x00, 0x00, transactionID, 0x00, 0x00, 0x00, 0x02, 0x00, 0x04, mode];
	packetSend(packet, 91);
}

function channelInit() {
	for (let channel = 0; channel < 6; channel++) {
		setChannelBrightness(channel);
	}
	const packet = [
		0x00,
		0x00,
		transactionID,
		0x00,
		0x00,
		0x00,
		0x0d,
		0x0f,
		0x08,
		0x06,
		0x01,
		0x50,
		0x19,
		0x50,
		0x19,
		0x50,
		0x19,
		0x50,
		0x19,
		0x50,
		0x19,
		0x50,
		0x19,
	];
	packetSend(packet, 91);

	const packet2 = [0x00, 0x00, transactionID, 0x00, 0x00, 0x00, 0x0d, 0x0f, 0x88, 0x06];
	packetSend(packet2, 91);
	hid.setEndpoint(1, 0x0001, 0x000c);
}

function setChannelBrightness(channel?: any) {
	const packet = [0x00, 0x00, transactionID, 0x00, 0x00, 0x00, 0x03, 0x0f, 0x04, 0x01, 0x1a + channel, 0xff];
	packetSend(packet, 91);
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
		ChannelLedCount = 80;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline');
	}

	let packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = Channel === 5 ? 0x84 : 0x04;
	packet[2] = Channel;
	packet[3] = Channel;
	packet[4] = 0x00;
	packet[5] = ChannelLedCount;
	packet = packet.concat(RGBData);
	hid.sendReport(packet, 321);
}

export function render(): void {
	for (let i = 0; i < 6; i++) {
		SendChannel(i);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 || endpoint.interface === 1;
}
