export const manifest: Manifest = {
	id: 'thermal-take/thermaltake-ring-controller',
	name: 'ThermalTake Riing Controller',
	vendor: 'thermal-take',
	kind: 'controller',
	usb: [
		{ vid: 0x264a, pid: 0x2135 },
		{ vid: 0x264a, pid: 0x2136 },
		{ vid: 0x264a, pid: 0x2137 },
	],
	grid: [1, 1],
	conflicts: [],
	controls: [
		{
			property: 'shutdownColor',
			label: 'Shutdown Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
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

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

const vLedNames: any[] = [];
const vLedPositions: any[] = [];
const ConnectedFans: any[] = [];

export function subdeviceController() {
	return true;
}
const DeviceMaxLedLimit = 270;

const ChannelArray = [
	['Channel 1', 54, 54],
	['Channel 2', 54, 54],
	['Channel 3', 54, 54],
	['Channel 4', 54, 54],
	['Channel 5', 54, 54],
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

	hid.write([0x00, 0xfe, 0x33], 193);
	hid.read([0x00, 0xfe, 0x33], 193);

	BurstFans();
}

export function render(): void {
	for (let channel = 0; channel < 5; channel++) {
		Sendchannel(channel);
	}

	PollFans();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		for (let channel = 0; channel < 5; channel++) {
			Sendchannel(channel, '#000000');
		}
	} else {
		hid.pause(2000);
	}
}

let n = 0;

function Sendchannel(Channel?: any, overrideColor?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).ledCount;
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

	if (n <= 1) {
		sendDirectPacket(Channel, RGBData);
		n = n + 1;
	} else {
		sendDirectPacket2(Channel, RGBData);
		n = n - 1;
	}
}

function sendDirectPacket(channel?: any, data?: any) {
	let packet = [0x00, 0x32, 0x52, channel + 1, 0x24, 0x03, 0x01, 0x00];
	packet = packet.concat(data);
	hid.write(packet, 128);
	hid.read(packet, 64, 10);
}

function sendDirectPacket2(channel?: any, data?: any) {
	let packet: any[] = [];
	packet[0x00] = 0x00;
	packet[0x01] = 0x32;
	packet[0x02] = 0x52;
	packet[0x03] = channel + 1;
	packet[0x04] = 0x24;
	packet[0x05] = 0x03;
	packet[0x06] = 0x02;
	packet[0x07] = 0x00;
	packet = packet.concat(data);
	hid.write(packet, 128);
	hid.read(packet, 64);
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

	hid.clearReadBuffer();

	for (let fan = 0; fan < 5; fan++) {
		const rpm = readFanRPM(fan);
		log(`Fan ${fan}: ${rpm}rpm`);

		if (rpm > 0 && !ConnectedFans.includes(`Fan ${fan}`)) {
			ConnectedFans.push(`Fan ${fan}`);
			fans.create(`Fan ${fan}`);
		}

		if (ConnectedFans.includes(`Fan ${fan}`)) {
			fans.setRpm(`Fan ${fan}`, rpm);

			const newSpeed = fans.normalizedLevel(`Fan ${fan}`) * 100;
			SetFanPercent(fan, newSpeed);
		}
	}
}

function BurstFans() {
	if (fans.disabled()) {
		return;
	}

	log('Bursting Fans for RPM based Detection');

	for (let Channel = 0; Channel < 5; Channel++) {
		SetFanPercent(Channel, 75);
	}
}

function SetFanPercent(channel?: any, FanSpeedPercent?: any) {
	const packet = [0x00, 0x32, 0x51, channel + 1, 0x01, FanSpeedPercent];
	hid.write(packet, 65);
	hid.read(packet, 64, 10);
}

function readFanRPM(channel?: any) {
	const FanData: any[] = [];

	let packet = [0x00, 0x33, 0x51, channel + 1];
	hid.write(packet, 65);
	packet = hid.read(packet, 64, 10);

	const RPM = (packet[7] << 8) + packet[6];
	FanData.push(`Fan ${channel} ${RPM}`);

	return RPM;
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
