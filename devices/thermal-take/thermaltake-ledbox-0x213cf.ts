export const manifest: Manifest = {
	id: 'thermal-take/thermaltake-ledbox-0x213cf',
	name: 'ThermalTake LedBox',
	vendor: 'thermal-take',
	kind: 'other',
	usb: [{ vid: 0x264a, pid: 0x213c }],
	grid: [1, 1],
	conflicts: [],
	controls: [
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

declare let LightingMode: any;
declare let forcedColor: any;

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

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		const channelInfo = ChannelArray[i];

		if (channelInfo) {
			leds.addChannel(...channelInfo);
		}
	}
}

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

	sendDirectPacket(Channel, RGBData);
}

function sendDirectPacket(Channel?: any, data?: any) {
	const packet = [0x00, 0x32, 0x52, Channel + 1, 0x18];
	packet.push(...data);

	hid.write(packet, 64);
	hid.read(packet, 64, 10);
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
