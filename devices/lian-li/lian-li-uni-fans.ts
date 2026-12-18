export const manifest: Manifest = {
	id: 'lian-li/lian-li-uni-fans',
	name: 'Lian Li Uni Fan Controller',
	vendor: 'lian-li',
	kind: 'cooler',
	usb: [{ vid: 0x0cf2, pid: 0x7750 }],
	grid: [5, 5],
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

export function ledNames() {
	return vLedNames;
}
export function ledPositions() {
	return vLedPos;
}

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

const ConnectedFans: any[] = [];
const vLedNames: any[] = [];
const vLedPos: any[] = [];
let ChannelIndex = 0;
let savedPollFanTimer = Date.now();
const PollModeInternal = 3000;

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

const DeviceMaxLedLimit = 64 * 3;
const DevicePulseLedCount = 32;
const RGBPacketLength = 192;

const LIAN_LI_COMMAND_FAN = 0x31;

const LIAN_LI_FAN_MANUAL_MODE = 0xf0;
const LIAN_LI_FAN_PWM_MODE = 0xff;

const COMMAND_ADDRESS = 0xe021;
const COMMIT_ADDRESS = 0xe02f;

const Channel_1_Controller = {
	action: 0xe300,
	commit: 0xe02f,
	mode: 0xe021,
	speed: 0xe022,
	direction: 0xe023,
	brightness: 0xe029,
	count: 0,
	fan_objects: ['Channel 1 Fan 1', 'Channel 1 Fan 2', 'Channel 1 Fan 3', 'Channel 1 Fan 4'],
	fanAction: 0xe8a0,
	fanCommit: 0xe890,
	fanRead: 0xe800,
	fanPMWCommit: 0xe818,
};

const Channel_2_Controller = {
	action: 0xe3c0,
	commit: 0xe03f,
	mode: 0xe031,
	speed: 0xe032,
	direction: 0xe033,
	brightness: 0xe039,
	count: 0,
	fan_objects: ['Channel 2 Fan 1', 'Channel 2 Fan 2', 'Channel 2 Fan 3', 'Channel 2 Fan 4'],
	fanAction: 0xe8a2,
	fanCommit: 0xe891,
	fanRead: 0xe802,
	fanPMWCommit: 0xe81a,
};

const Channel_3_Controller = {
	action: 0xe480,
	commit: 0xe04f,
	mode: 0xe041,
	speed: 0xe042,
	direction: 0xe043,
	brightness: 0xe049,
	count: 0,
	fan_objects: ['Channel 3 Fan 1', 'Channel 3 Fan 2', 'Channel 3 Fan 3', 'Channel 3 Fan 4'],
	fanAction: 0xe8a4,
	fanCommit: 0xe892,
	fanRead: 0xe804,
	fanPMWCommit: 0xe81c,
};

const Channel_4_Controller = {
	action: 0xe540,
	commit: 0xe05f,
	mode: 0xe051,
	speed: 0xe052,
	direction: 0xe053,
	brightness: 0xe059,
	count: 0,
	fan_objects: ['Channel 4 Fan 1', 'Channel 4 Fan 2', 'Channel 4 Fan 3', 'Channel 4 Fan 4'],
	fanAction: 0xe8a6,
	fanCommit: 0xe893,
	fanRead: 0xe806,
	fanPMWCommit: 0xe81e,
};
const ChannelObjectArray = [Channel_1_Controller, Channel_2_Controller, Channel_3_Controller, Channel_4_Controller];

export function init(): void {
	SetupChannels();

	for (let channel = 0; channel < 4; channel++) {
		let packet = [1];
		sendControlPacket(ChannelObjectArray[channel].mode, packet, 1);

		packet = [1];
		sendControlPacket(ChannelObjectArray[channel].speed, packet, 1);

		packet = [0];
		sendControlPacket(ChannelObjectArray[channel].direction, packet, 1);

		packet = [0];
		sendControlPacket(ChannelObjectArray[channel].brightness, packet, 1);

		packet = [1];
		sendControlPacket(ChannelObjectArray[channel].commit, packet, 1);
	}

	SetMoboPassthrough();
	SetFanMode();

	BurstFans();
}

export function shutdown() {}

export function render(): void {
	PollFans();

	if (!moboSync) {
		SendChannels();
	}
}

function SendChannels() {
	let packet: any[] = [];
	packet[0] = 0x34;
	sendControlPacket(COMMAND_ADDRESS, packet, 1);
	sendCommit();

	for (let channel = 0; channel < 4; channel++) {
		packet = [0x32, 16 * channel + 3];
		sendControlPacket(COMMAND_ADDRESS, packet, 2);
		sendCommit();
	}

	if (leds.count() === 0) {
		SendSingleChannel(ChannelIndex);
		ChannelIndex = (ChannelIndex + 1) % 4;
	} else {
		do {
			ChannelIndex = (ChannelIndex + 1) % 4;
		} while (!isChannelActive(ChannelIndex));

		log(ChannelIndex);
		SendSingleChannel(ChannelIndex);
	}
}

function SendSingleChannel(Channel?: any) {
	let packet = getChannelColors(Channel);
	sendControlPacket(ChannelObjectArray[Channel].action, packet, RGBPacketLength);

	hid.pause(1);

	packet = [1];
	sendControlPacket(ChannelObjectArray[Channel].commit, packet, 1);
}

function getChannelColors(Channel?: any) {
	const ChannelName = ChannelArray[Channel][0];
	let ChannelLedCount = leds.channel(ChannelName).LedCount();
	let RGBData: any[] = [];

	if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', 'RBG');
	} else if (leds.count() === 0) {
		ChannelLedCount = DevicePulseLedCount;

		const pulseColor = leds.channelPulseColor(ChannelName);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', 'RBG');
	} else {
		RGBData = leds.channel(ChannelName).getColors('Inline', 'RBG');
	}

	return RGBData;
}

function isChannelActive(channelIdx?: any) {
	const channelName = ChannelArray[channelIdx][0];

	return leds.channel(channelName).LedCount();
}

export function onmoboSyncChanged() {
	SetMoboPassthrough(moboSync);
}

function SetMoboPassthrough(Enable?: any) {
	const packet = [0x30, Enable];
	sendControlPacket(COMMAND_ADDRESS, packet, 2);
	sendCommit();
}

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

		if (FanMode === 'Ace' && ConnectedFans.includes(`Fan ${fan}`)) {
			fans.setRpm(`Fan ${fan}`, rpm);

			const newSpeed = fans.normalizedLevel(`Fan ${fan}`) * 100;
			SetFanPercent(fan, newSpeed);
		}
	}
}

function readFanRPM(channel?: any) {
	const packet = readControlPacket(ChannelObjectArray[channel].fanRead, [], 2);

	return packet[0] | (packet[1] << 8);
}

function BurstFans() {
	if (fans.disabled()) {
		return;
	}

	log('Bursting Fans for RPM based Detection');

	for (let Channel = 0; Channel < 4; Channel++) {
		SetFanPercent(Channel, 75);
	}
}

function SetFanPercent(channel?: any, percent?: any) {
	const rpm = Math.round((1900 * percent) / 100);
	log(`Setting Channel ${channel} to ${Math.round(percent)}% Fan Speed, UniFan rpm equivalent: ${rpm}`);
	SetFanRPM(channel, rpm);
}

function SetFanRPM(channel?: any, rpm?: any) {
	const packet: any[] = [];
	packet[0] = rpm % 256;
	packet[1] = Math.floor(rpm / 256);

	sendControlPacket(ChannelObjectArray[channel].fanAction, packet, 2);

	packet[0] = 1;
	sendControlPacket(ChannelObjectArray[channel].fanCommit, packet, 1);
}

export function onFanModeChanged() {
	SetFanMode();
}

function SetFanMode() {
	if (FanMode === 'Ace') {
		SendFanControlModePacket(LIAN_LI_FAN_MANUAL_MODE);
	} else {
		for (let channel = 0; channel < 4; channel++) {
			const packet = [0];

			sendControlPacket(ChannelObjectArray[channel].fanCommit, packet, 2);
			packet[0] = 1;
			sendControlPacket(ChannelObjectArray[channel].fanPMWCommit, packet, 1);
		}

		SendFanControlModePacket(LIAN_LI_FAN_PWM_MODE);
	}
}

function SendFanControlModePacket(mode?: any) {
	const packet = [LIAN_LI_COMMAND_FAN, mode];
	sendControlPacket(COMMAND_ADDRESS, packet, 2);
	sendCommit();
}

function readControlPacket(index?: any, data?: any, length?: any) {
	return hid.controlTransfer(0xc0, 0x81, 0, index, data, length, 1000);
}

function sendControlPacket(index?: any, data?: any, length?: any) {
	hid.controlTransfer(0x40, 0x80, 0, index, data, length, 1000);
}

function sendCommit() {
	const packet = [0x01];

	hid.controlTransfer(0x40, 0x80, 0, COMMIT_ADDRESS, packet, 1, 1000);
}
