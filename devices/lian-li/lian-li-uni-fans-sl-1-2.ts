export const manifest: Manifest = {
	id: 'lian-li/lian-li-uni-fans-sl-1-2',
	name: 'Lian Li Uni Fan Controller SL 1.2',
	vendor: 'lian-li',
	kind: 'cooler',
	usb: [{ vid: 0x0cf2, pid: 0xa100 }],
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
		{
			property: 'moboSync',
			group: '',
			label: 'Enable Passthrough Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'FanMode',
			group: '',
			label: 'Fan Speed Mode',
			type: 'combobox',
			values: ['Ace', 'Motherboard PWM'],
			default: 'Ace',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let moboSync: any;
declare let FanMode: any;

export function deviceMessages() {
	return [
		{
			property: 'Limited Frame Rate',
			message: 'Limited Frame Rate',
			tooltip:
				"This device's firmware is limited to a slower refresh rate than other device's when using more then 2 channels",
		},
	];
}
export function subdeviceController() {
	return true;
}

const DeviceMaxLedLimit = 64 * 3;

const ChannelArray = [
	['Channel 1', 64],
	['Channel 2', 64],
	['Channel 3', 64],
	['Channel 4', 64],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

const COMMAND_ADDRESS = 0xe020;

const Channel_1_Controller = {
	action: 0xe300,
	commit: 0xe020,
	count: 0,
	fan_objects: ['Channel 1 Fan 1', 'Channel 1 Fan 2', 'Channel 1 Fan 3', 'Channel 1 Fan 4'],
	fanAction: 0xd8a0,
	fanCommit: 0xd890,
	fanRead: 0xd800,
	fanPMWCommit: 0xe818,
};

const Channel_2_Controller = {
	action: 0xe3c0,
	commit: 0xe030,
	count: 0,
	fan_objects: ['Channel 2 Fan 1', 'Channel 2 Fan 2', 'Channel 2 Fan 3', 'Channel 2 Fan 4'],
	fanAction: 0xd8a2,
	fanCommit: 0xd891,
	fanRead: 0xd802,
	fanPMWCommit: 0xe81a,
};

const Channel_3_Controller = {
	action: 0xe480,
	commit: 0xe040,

	count: 0,
	fan_objects: ['Channel 3 Fan 1', 'Channel 3 Fan 2', 'Channel 3 Fan 3', 'Channel 3 Fan 4'],
	fanAction: 0xd8a4,
	fanCommit: 0xd892,
	fanRead: 0xd804,
	fanPMWCommit: 0x81c,
};

const Channel_4_Controller = {
	action: 0xe540,
	commit: 0xe050,
	count: 0,
	fan_objects: ['Channel 4 Fan 1', 'Channel 4 Fan 2', 'Channel 4 Fan 3', 'Channel 4 Fan 4'],
	fanAction: 0xd8a6,
	fanCommit: 0xd893,
	fanRead: 0xd806,
	fanPMWCommit: 0xe81e,
};

const vLedNames: any[] = [];
const vLedPos: any[] = [];
const ConnectedFans: any[] = [];

const channelArray = [Channel_1_Controller, Channel_2_Controller, Channel_3_Controller, Channel_4_Controller];
const PACKET_START = [0x00, 0x34, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
const PACKET_COMMIT = [0x00, 0x01, 0xff, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPos;
}

export function init(): void {
	SetupChannels();

	setFans();

	for (let channel = 0; channel < 4; channel++) {
		const packet = [0x00, 0x32, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
		packet[2] = 0x10 * channel + 3;
		sendControlPacket(COMMAND_ADDRESS, packet, 16);
	}

	sendControlPacket(COMMAND_ADDRESS, PACKET_START, 16);
	setMoboPassthrough();

	sendControlPacket(
		COMMAND_ADDRESS,
		[0x00, 0x01, 0x02, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01],
		16,
	);
}

export function render(): void {
	if (FanMode === 'Ace') {
		PollFans();
	}

	if (!moboSync) {
		sendChannels();
	}
}

export function shutdown() {}

export function onmoboSyncChanged() {
	setMoboPassthrough();
}

export function onFanModeChanged() {
	setFanMode();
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

	for (let fan = 0; fan < 4; fan++) {
		const rpm = readFanRPM(fan);
		log(`Fan ${fan}: ${rpm}rpm`);

		if (rpm > 0 && !ConnectedFans.includes(`Fan ${fan}`)) {
			ConnectedFans.push(`Fan ${fan}`);
			fans.create(`Fan ${fan}`);
		}

		if (ConnectedFans.includes(`Fan ${fan}`)) {
			fans.setRpm(`Fan ${fan}`, rpm);

			const newSpeed = fans.normalizedLevel(`Fan ${fan}`) * 100;
			setFanPercent(fan, newSpeed);
		}
	}
}

function setFans() {
	for (let channel = 0; channel < 4; channel++) {
		channelArray[channel].count = 4;
	}
}

function readFanRPM(channel?: any) {
	const packet = readControlPacket(channelArray[channel].fanRead, [], 2);

	return packet[0] | (packet[1] << 8);
}

function setFanPercent(channel?: any, percent?: any) {
	let rpm = Math.round((1900 * percent) / 100);
	rpm = Math.max(800, rpm);
	log(`Setting Channel ${channel} to ${Math.round(percent)}% Fan Speed, UniFan rpm equivalent: ${rpm}`);
	setFanRPM(channel, rpm);
}

function setFanRPM(channel?: any, rpm?: any) {
	const packet: any[] = [];
	packet[0] = rpm % 256;
	packet[1] = Math.floor(rpm / 256);

	sendControlPacket(channelArray[channel].fanAction, packet, 2);

	packet[0] = 1;
	sendControlPacket(channelArray[channel].fanCommit, packet, 1);
}

let savedFanMode;

function setFanMode() {
	if (savedFanMode != FanMode) {
		savedFanMode = FanMode;

		if (savedFanMode == 'Manual') {
			setFanRPM(true);
		} else if (savedFanMode == 'PWM') {
			for (let channel = 0; channel < 4; channel++) {
				const packet = [0x00, 0x31, 0x10, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
				packet[2] = (0x10 << channel) + 0x0f;
				sendControlPacket(COMMAND_ADDRESS, packet, 16);
				log(packet);
			}
		}
	}
}

function sendChannels() {
	for (let Channel = 0; Channel < 4; Channel++) {
		if (isChannelActive(Channel)) {
			if (leds.channel(ChannelArray[Channel][0]).LedCount() != 0) {
				const packet = getChannelColors(Channel);
				sendControlPacket(channelArray[Channel].action, packet, 192);

				hid.pause(5);
				sendControlPacket(channelArray[Channel].commit, PACKET_COMMIT, 192);
			}
		}
	}
}

function getChannelColors(Channel?: any, shutdown = false) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (LightingMode == 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', 'RBG');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 64;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', 'RBG');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', 'RBG');
	}

	return RGBData;
}

function isChannelActive(channelIdx?: any) {
	return channelArray[channelIdx].count > 0;
}

function setMoboPassthrough() {
	const packet = [0x00, 0x30, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
	packet[2] = moboSync;

	sendControlPacket(COMMAND_ADDRESS, packet, 16);
}

function readControlPacket(index?: any, data?: any, length?: any) {
	return hid.controlTransfer(0xc0, 0x81, 0, index, data, length, 1000);
}

function sendControlPacket(index?: any, data?: any, length?: any) {
	hid.controlTransfer(0x40, 0x80, 0, index, data, length, 1000);
	hid.pause(1);
}
