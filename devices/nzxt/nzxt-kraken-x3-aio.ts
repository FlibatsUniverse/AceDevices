import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'nzxt/nzxt-kraken-x3-aio',
	name: 'NZXT Kraken X3',
	vendor: 'nzxt',
	kind: 'cooler',
	usb: [
		{ vid: 0x1e71, pid: 0x2007 },
		{ vid: 0x1e71, pid: 0x2014 },
	],
	grid: [4, 4],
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

let Liquid_Temp;
let Pump_Speed;
let Pump_RPM;

const vLedPositions = [
	[1, 0],
	[2, 0],
	[0, 1],
	[3, 1],
	[0, 2],
	[3, 2],
	[1, 3],
	[2, 3],

	[1, 2],
];

const vLedMap = [7, 0, 6, 1, 5, 2, 4, 3];

const vLedNames = ['Led 1', 'Led 2', 'Led 3', 'Led 4', 'Led 5', 'Led 6', 'Led 7', 'Led 8', 'Logo'];
const DeviceMaxLedLimit = 80;
const MinimumSpeed = 25;

const ChannelArray = [['Channel 1', 40]];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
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
	BurstFans();
}

export function render(): void {
	PollFans();
	sendchannel1Colors(0);
	sendchannelPumpColors(1);
	sendLogo();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendchannelPumpColors(1, '#000000');
		sendchannel1Colors(0, '#000000');
		sendLogo('#000000');
	} else {
		sendchannelPumpColors(1, shutdownColor);
		sendchannel1Colors(0, shutdownColor);
		sendLogo(shutdownColor);
	}
}

function StreamLightingPacketChanneled(count?: any, data?: any, channel?: any) {
	let totalLedCount = count;

	for (let packetNumber = 0; packetNumber < 2; packetNumber++) {
		const ledsToSend = totalLedCount >= 60 ? 60 : totalLedCount;
		totalLedCount -= ledsToSend;

		const packet = [0x22, 0x10 | packetNumber, 0x01 << channel, 0x00];
		packet.push(...data.splice(0, ledsToSend));

		hid.write(packet, 64);
	}
}

function sendchannelPumpColors(channel?: any, overrideColor?: any) {
	const RGBdata: any[] = [];
	let TotalLedCount = 0;

	for (let iIdx = 0; iIdx < vLedMap.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode == 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		RGBdata[vLedMap[iIdx] * 3] = col[1];
		RGBdata[vLedMap[iIdx] * 3 + 1] = col[0];
		RGBdata[vLedMap[iIdx] * 3 + 2] = col[2];
		TotalLedCount += 3;
	}

	StreamLightingPacketChanneled(TotalLedCount, RGBdata, channel);
	SubmitLightingColors(channel);
}

function sendchannel1Colors(Channel?: any, overrideColor?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	if (!ChannelLedCount) {
		return;
	}
	let RGBData: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline', 'GRB');
	} else if (LightingMode == 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', 'GRB');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 40;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', 'GRB');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', 'GRB');
	}

	StreamLightingPacketChanneled(ChannelLedCount * 3, RGBData, Channel);
	SubmitLightingColors(Channel);
}

function sendLogo(overrideColor?: any) {
	const iPxX = vLedPositions[8][0];
	const iPxY = vLedPositions[8][1];

	let col;

	if (overrideColor) {
		col = hexToRgb(overrideColor);
	} else if (LightingMode == 'Forced') {
		col = hexToRgb(forcedColor);
	} else {
		col = leds.color(iPxX, iPxY);
	}

	const packet = [0x2a, 0x04, 0x04, 0x04, 0x00, 0x32, 0x00, col[1], col[0], col[2]];

	packet[56] = 0x01;
	packet[57] = 0x00;
	packet[58] = 0x01;
	packet[59] = 0x03;

	hid.write(packet, 64);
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
		0x28,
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
}

let savedPollFanTimer = Date.now();
const PollModeInternal = 3000;

function PollFans() {
	if (Date.now() - savedPollFanTimer < PollModeInternal) {
		return;
	}

	savedPollFanTimer = Date.now();

	if (fans.disabled()) {
		return;
	}
	const pump = 1;
	const pumprpm = Pump_RPM;
	log(`Pump RPM: ${pumprpm}`);

	if (pumprpm > 0) {
		fans.create(`Pump ${pump}`);
	}

	fans.setRpm(`Pump ${pump}`, pumprpm);

	const newSpeed = fans.normalizedLevel(`Pump ${pump}`) * 100;
	PumpSetup(newSpeed);
}

function BurstFans() {
	const BurstSpeed = 50;

	if (fans.disabled()) {
		return;
	}

	log('Bursting Fans for RPM based Detection');

	PumpSetup(BurstSpeed);
}

function PumpSetup(speed?: any) {
	const packet = [0x72, 0x01, 0x00, 0x00];

	for (let RPMBytes = 0; RPMBytes < 40; RPMBytes++) {
		const Offset = RPMBytes + 4;
		packet[Offset] = Math.max(speed, MinimumSpeed);
	}

	log(`Setting Kraken Pump to ${Math.round(speed)}% `);
	hid.write(packet, 64);

	do {
		const packet = hid.read([0x0], 64, 10);

		if (packet[0] == 0x75 && packet[1] == 0x02) {
			Liquid_Temp = packet[15] + packet[16] / 10;
			Pump_RPM = (packet[18] << 8) | packet[17];
			Pump_Speed = packet[19];
			log('Reported Pump Speed: ' + Pump_Speed + ' %');
			log('Liquid Temperature: ' + Liquid_Temp + ' °C');
		}
	} while (hid.getLastReadSize() > 0);
}
