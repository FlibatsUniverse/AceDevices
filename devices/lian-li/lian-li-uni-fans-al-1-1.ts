export const manifest: Manifest = {
	id: 'lian-li/lian-li-uni-fans-al-1-1',
	name: 'Lian Li Uni Fan Controller AL 1.1',
	vendor: 'lian-li',
	kind: 'cooler',
	usb: [{ vid: 0x0cf2, pid: 0xa101 }],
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
		{
			property: 'newProtocol',
			group: '',
			label: 'Enable Firmware V1.7 Protocol',
			type: 'boolean',
			default: 'false',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let moboSync: any;
declare let FanMode: any;
declare let newProtocol: any;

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

const DeviceMaxLedLimit = 240;

const ChannelArray = [
	['Channel 1', 80],
	['Channel 2', 80],
	['Channel 3', 80],
	['Channel 4', 80],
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
	fan_objects: ['Channel 1 Fan 1', 'Channel 1 Fan 2', 'Channel 1 Fan 3', 'Channel 1 Fan 4'],
	fanAction: 0xd8a0,
	innerAction: [0xe500, 0xe53c, 0xe578, 0xe5b4],
	outerAction: [0xe518, 0xe554, 0xe590, 0xe5cc],
	commitInner: 0xe020,
	commitOuter: 0xe030,

	fanCommit: 0xd890,
	fanRead: 0xd800,
	fanPMWCommit: 0xe818,
};

const Channel_2_Controller = {
	action: 0xe3c0,
	fan_objects: ['Channel 2 Fan 1', 'Channel 2 Fan 2', 'Channel 2 Fan 3', 'Channel 2 Fan 4'],
	fanAction: 0xd8a2,
	innerAction: [0xe5f0, 0xe62c, 0xe668, 0xe6a4],
	outerAction: [0xe608, 0xe644, 0xe680, 0xe6bc],
	commitInner: 0xe040,
	commitOuter: 0xe050,

	fanCommit: 0xd891,
	fanRead: 0xd802,
	fanPMWCommit: 0xe81a,
};

const Channel_3_Controller = {
	action: 0xe480,
	fan_objects: ['Channel 3 Fan 1', 'Channel 3 Fan 2', 'Channel 3 Fan 3', 'Channel 3 Fan 4'],
	fanAction: 0xd8a4,
	innerAction: [0xe6e0, 0xe71c, 0xe758, 0xe794],
	outerAction: [0xe6f8, 0xe734, 0xe770, 0xe7ac],
	commitInner: 0xe060,
	commitOuter: 0xe070,

	fanCommit: 0xd892,
	fanRead: 0xd804,
	fanPMWCommit: 0x81c,
};

const Channel_4_Controller = {
	action: 0xe540,
	fan_objects: ['Channel 4 Fan 1', 'Channel 4 Fan 2', 'Channel 4 Fan 3', 'Channel 4 Fan 4'],
	fanAction: 0xd8a6,
	innerAction: [0xe7d0, 0xe80c, 0xe848, 0xe884],
	outerAction: [0xe7e8, 0xe824, 0xe860, 0xe89c],
	commitInner: 0xe080,
	commitOuter: 0xe090,

	fanCommit: 0xd893,
	fanRead: 0xd806,
	fanPMWCommit: 0xe81e,
};

const innerChannelRGBDict = [0x30, 0x32, 0x34, 0x36];
const outerChannelRGBDict = [0x31, 0x33, 0x35, 0x37];
const innerChannelRGBCommitDict = [0x10, 0x12, 0x14, 0x16];
const outerChannelRGBCommitDict = [0x11, 0x13, 0x15, 0x17];

const vLedNames: any[] = [];
const vLedPos: any[] = [];
const ConnectedFans: any[] = [];

let ChannelRGBData;
let innerRGBData;
let outerRGBData;
let fanledcount;
let fancount;

const channelArray = [Channel_1_Controller, Channel_2_Controller, Channel_3_Controller, Channel_4_Controller];
const PACKET_START = [0x00, 0x43, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
const PACKET_COMMIT = [0x00, 0x01, 0xff, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPos;
}

export function init(): void {
	sendControlPacket(COMMAND_ADDRESS, PACKET_START, 16);

	SetupChannels();

	setFans();

	setMoboPassthrough();
}

export function onmoboSyncChanged() {
	setMoboPassthrough();
}

export function onFanModeChanged() {
	setFanMode();
}

export function render(): void {
	if (FanMode === 'Ace') {
		PollFans();
	}

	if (moboSync === false) {
		if (newProtocol) {
			sendV17Channels();
		} else {
			sendChannels();
		}
	}
}

export function shutdown() {}

function setFans() {
	let packet = [0x00, 0x40, 0x01, 0x50, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
	sendControlPacket(COMMAND_ADDRESS, packet, 16);
	packet = [0x00, 0x40, 0x02, 0x50, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
	sendControlPacket(COMMAND_ADDRESS, packet, 16);
	packet = [0x00, 0x40, 0x03, 0x50, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
	sendControlPacket(COMMAND_ADDRESS, packet, 16);
	packet = [0x00, 0x40, 0x04, 0x50, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
	sendControlPacket(COMMAND_ADDRESS, packet, 16);
}

function sendV17Channels() {
	for (let Channel = 0; Channel < 4; Channel++) {
		const innerRGBData: any[] = [];
		const outerRGBData: any[] = [];

		if (leds.channel(ChannelArray[Channel][0]).LedCount() > 0) {
			const ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
			ChannelRGBData = getChannelColors(Channel, ChannelLedCount);

			for (let fan = 0; fan < 4; fan++) {
				innerRGBData.push(...ChannelRGBData.splice(0, 8 * 3));
				outerRGBData.push(...ChannelRGBData.splice(0, 12 * 3));
			}
			const innerChannelPacket = [0xe0, innerChannelRGBDict[Channel]];
			const outerChannelPacket = [0xe0, outerChannelRGBDict[Channel]];
			innerChannelPacket.push(...innerRGBData);
			outerChannelPacket.push(...outerRGBData);
			hid.write(innerChannelPacket, 353);
			hid.write(outerChannelPacket, 353);
			hid.sendReport([0xe0, innerChannelRGBCommitDict[Channel], 0x01, 0x02], 353);
			hid.sendReport([0xe0, outerChannelRGBCommitDict[Channel], 0x01, 0x02], 353);
		}
	}
}

function sendChannels() {
	for (let Channel = 0; Channel < 4; Channel++) {
		if (leds.channel(ChannelArray[Channel][0]).LedCount() > 0) {
			fanledcount = 0;
			fancount = 0;

			const ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
			ChannelRGBData = getChannelColors(Channel, ChannelLedCount);

			do {
				fancount++;
				fanledcount = fancount * 20;
			} while (leds.channel(ChannelArray[Channel][0]).LedCount() >= fanledcount);

			fanledcount = fanledcount - 20;
			fancount = fancount - 1;

			for (let fan = 0; fan < fancount; fan++) {
				innerRGBData = ChannelRGBData.splice(0, 8 * 3);
				sendControlPacket(channelArray[Channel].innerAction[fan], innerRGBData, 24);

				outerRGBData = ChannelRGBData.splice(0, 12 * 3);
				sendControlPacket(channelArray[Channel].outerAction[fan], outerRGBData, 36);
			}

			sendControlPacket(channelArray[Channel].commitInner, PACKET_COMMIT, 16);
			sendControlPacket(channelArray[Channel].commitOuter, PACKET_COMMIT, 16);
		}
	}
}

function getChannelColors(Channel?: any, ledcount?: any, shutdown = false) {
	let RGBData: any[] = [];

	if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ledcount, 'Inline', 'RBG');
	} else if (leds.count() === 0) {
		ledcount = 80;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0], ledcount);
		RGBData = leds.colorArray(pulseColor, ledcount, 'Inline', 'RBG');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', 'RBG');
	}

	return RGBData;
}

let savedMoboPassthrough;

function setMoboPassthrough() {
	if (savedMoboPassthrough !== moboSync) {
		savedMoboPassthrough = moboSync;

		const packet = [0x00, 0x41, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];
		packet[2] = moboSync;

		sendControlPacket(COMMAND_ADDRESS, packet, 16);
	}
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

function readControlPacket(index?: any, data?: any, length?: any) {
	return hid.controlTransfer(0xc0, 0x81, 0, index, data, length, 1000);
}

function sendControlPacket(index?: any, data?: any, length?: any) {
	hid.controlTransfer(0x40, 0x80, 0, index, data, length, 1000);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
