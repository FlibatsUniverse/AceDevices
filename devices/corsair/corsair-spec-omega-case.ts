export const manifest: Manifest = {
	id: 'corsair/corsair-spec-omega-case',
	name: 'Corsair Spec Omega Case',
	vendor: 'corsair',
	kind: 'controller',
	usb: [{ vid: 0x1b1c, pid: 0x1d04 }],
	grid: [40, 3],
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

const vKeyNames = [
	'Led 0',
	'Led 1',
	'Led 2',
	'Led 3',
	'Led 4',
	'Led 5',
	'Led 6',
	'Led 7',
	'Led 8',
	'Led 9',
	'Led 10',
	'Led 11',
	'Led 12',
	'Led 13',
	'Led 14',
	'Led 15',
	'Led 16',
	'Led 17',
	'Led 18',
	'Led 19',
	'Led 20',
	'Led 21',
	'Led 22',
	'Led 23',
	'Led 24',
	'Led 25',
	'Led 26',
	'Led 27',
	'Led 28',
	'Led 29',
	'Led 30',
	'Led 31',
	'Led 32',
];

const vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[15, 0],
	[16, 0],
	[17, 0],
	[18, 0],
	[19, 0],
	[20, 0],
	[21, 0],
	[22, 0],
	[23, 0],
	[24, 0],
	[25, 0],
	[26, 0],
	[27, 0],
	[28, 0],
	[29, 0],
	[30, 0],
	[31, 0],
	[32, 0],
];

const CORSAIR_LIGHTING_CONTROLLER_STREAM = 0x32;
const CORSAIR_LIGHTING_CONTROLLER_COMMIT = 0x33;

const CORSAIR_LIGHTING_CONTROLLER_MODE = 0x38;

const CORSAIR_HARDWARE_MODE = 0x01;
const CORSAIR_SOFTWARE_MODE = 0x02;
const DeviceMaxLedLimit = 204;

const ChannelArray = [['Channel 1', 204, 174]];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		const channelInfo = ChannelArray[i];

		if (channelInfo) {
			leds.addChannel(...channelInfo);
		}
	}
}

export function init(): void {
	SetupChannels();
}

export function shutdown() {
	let packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_MODE, 0x00, CORSAIR_HARDWARE_MODE];
	hid.write(packet, 65);

	packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_MODE, 0x01, CORSAIR_HARDWARE_MODE];
	hid.write(packet, 65);
}

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

function Send30(channel?: any) {
	const red = [210];
	const green = [210];
	const blue = [210];

	for (let iIdx = 0; iIdx < 30; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		const mxPxColor = leds.color(iPxX, iPxY);
		red[iIdx] = mxPxColor[0];
		green[iIdx] = mxPxColor[1];
		blue[iIdx] = mxPxColor[2];
	}

	InitChannel(channel);

	StreamLightingPacketChanneled(0, 30, 0, red.splice(0, 30), channel);

	StreamLightingPacketChanneled(0, 30, 1, green.splice(0, 30), channel);

	StreamLightingPacketChanneled(0, 30, 2, blue.splice(0, 30), channel);
}

function SendChannel(Channel?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let ColorData: any[] = [];

	if (LightingMode === 'Forced') {
		ColorData = leds.colorArray(forcedColor, ChannelLedCount, 'Seperate');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 120;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		ColorData = leds.colorArray(pulseColor, ChannelLedCount, 'Seperate');
	} else {
		ColorData = leds.channel(ChannelArray[Channel][0]).getColors('Seperate');
	}

	const RedChannelData = ColorData[0];
	const GreenChannelData = ColorData[1];
	const BlueChannelData = ColorData[2];

	Channel += 1;

	InitChannel(Channel);

	let ledsSent = 0;
	ChannelLedCount = ChannelLedCount >= 204 ? 204 : ChannelLedCount;

	while (ChannelLedCount > 0) {
		const ledsToSend = ChannelLedCount >= 50 ? 50 : ChannelLedCount;

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 0, RedChannelData.splice(0, ledsToSend), Channel);

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 1, GreenChannelData.splice(0, ledsToSend), Channel);

		StreamLightingPacketChanneled(ledsSent, ledsToSend, 2, BlueChannelData.splice(0, ledsToSend), Channel);

		ledsSent += ledsToSend;
		ChannelLedCount -= ledsToSend;
	}
}

export function render(): void {
	Send30(0);

	SendChannel(0);

	SubmitLightingColors();
}

function InitChannel(channel?: any) {
	const packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_MODE, channel, CORSAIR_SOFTWARE_MODE];

	hid.write(packet, 65);
	hid.read(packet, 17);
}

function StreamLightingPacketChanneled(start?: any, count?: any, colorChannel?: any, data?: any, channel?: any) {
	let packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_STREAM, channel, start, count, colorChannel];
	packet = packet.concat(data);

	hid.write(packet, 65);
	hid.read(packet, 17);
}

function SubmitLightingColors() {
	const packet = [0x00, CORSAIR_LIGHTING_CONTROLLER_COMMIT, 0xff];

	hid.write(packet, 65);
	hid.read(packet, 17);
}
export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
