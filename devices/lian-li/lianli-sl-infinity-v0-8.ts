export const manifest: Manifest = {
	id: 'lian-li/lianli-sl-infinity-v0-8',
	name: 'Lian Li Uni Fan Controller SL Infinity V0.8',
	vendor: 'lian-li',
	kind: 'keyboard',
	usb: [{ vid: 0x0cf2, pid: 0xa102 }],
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
		{
			property: 'moboSync',
			label: 'Enable Passthrough Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'FanMode',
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

const DeviceMaxLedLimit = 80 * 4;

const ChannelArray = [
	['Channel 1', 80],
	['Channel 2', 80],
	['Channel 3', 80],
	['Channel 4', 80],
];

const InnerDict = {
	0: 0x30,
	1: 0x32,
	2: 0x34,
	3: 0x36,
};

const OuterDict = {
	0: 0x31,
	1: 0x33,
	2: 0x35,
	3: 0x37,
};

const InnerApplyDict = {
	0: 0x10,
	1: 0x12,
	2: 0x14,
	3: 0x16,
};

const OuterApplyDict = {
	0: 0x11,
	1: 0x13,
	2: 0x15,
	3: 0x17,
};

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

const COMMAND_ADDRESS = 0xe020;

const Channel_1_Controller = {
	action: 0xe300,
	count: 0,
	fan_objects: ['Channel 1 Fan 1', 'Channel 1 Fan 2', 'Channel 1 Fan 3', 'Channel 1 Fan 4'],
	fanAction: 0x20,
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
	count: 0,
	fan_objects: ['Channel 2 Fan 1', 'Channel 2 Fan 2', 'Channel 2 Fan 3', 'Channel 2 Fan 4'],
	fanAction: 0x21,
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
	count: 0,
	fan_objects: ['Channel 3 Fan 1', 'Channel 3 Fan 2', 'Channel 3 Fan 3', 'Channel 3 Fan 4'],
	fanAction: 0x22,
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
	count: 0,
	fan_objects: ['Channel 4 Fan 1', 'Channel 4 Fan 2', 'Channel 4 Fan 3', 'Channel 4 Fan 4'],
	fanAction: 0x23,
	innerAction: [0xe7d0, 0xe80c, 0xe848, 0xe884],
	outerAction: [0xe7e8, 0xe824, 0xe860, 0xe89c],
	commitInner: 0xe080,
	commitOuter: 0xe090,

	fanCommit: 0xd893,
	fanRead: 0xd806,
	fanPMWCommit: 0xe81e,
};

const vLedNames: any[] = [];
const vLedPos: any[] = [];
const ConnectedFans: any[] = [];

const channelArray = [Channel_1_Controller, Channel_2_Controller, Channel_3_Controller, Channel_4_Controller];
const PACKET_START = [0x00, 0x43, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPos;
}

export function init(): void {
	sendControlPacket(COMMAND_ADDRESS, PACKET_START, 16);

	SetupChannels();

	setMoboPassthrough();
	setFanMode();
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

	if (!moboSync) {
		sendColors();
	}
}

export function shutdown() {}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}

function getChannelColors(Channel?: any, ledcount?: any, shutdown = false) {
	let RGBData: any[] = [];

	if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ledcount, 'Inline', 'RBG');
	} else if (leds.count() == 0) {
		ledcount = 80;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0], ledcount);
		RGBData = leds.colorArray(pulseColor, ledcount, 'Inline', 'RBG');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', 'RBG');
	}

	return RGBData;
}

function sendColors() {
	for (let Channel = 0; Channel < 4; Channel++) {
		const ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();

		if (ChannelLedCount > 0) {
			const ChannelRGBData = getChannelColors(Channel, ChannelLedCount);
			let innerRGBData: any[] = [];
			let outerRGBData: any[] = [];

			for (let fan = 0; fan < 4; fan++) {
				innerRGBData = innerRGBData.concat(ChannelRGBData.splice(0, 8 * 3));
				outerRGBData = outerRGBData.concat(ChannelRGBData.splice(0, 12 * 3));
			}

			let packet = [0xe0, InnerDict[Channel]];

			packet = packet.concat(innerRGBData);
			hid.write(packet, 353);

			packet = [0xe0, OuterDict[Channel]];
			packet = packet.concat(outerRGBData);
			hid.write(packet, 353);

			packet = [0xe0, InnerApplyDict[Channel], 0x01, 0x02];
			hid.write(packet, 353);

			packet = [0xe0, OuterApplyDict[Channel], 0x01, 0x02];
			hid.write(packet, 353);
			hid.pause(12);
		}
	}

	hid.pause(7);
}

function setMoboPassthrough() {
	hid.write([0xe0, 0x10, 0x61, moboSync], 353);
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
	const packet: any[] = [];
	packet[0] = 0xe0;
	packet[1] = channelArray[channel].fanAction;
	packet[2] = 0x00;
	packet[3] = percent;

	hid.write(packet, 353);
}

function setFanMode() {
	if (FanMode != 'Ace') {
		var packet = [0xe0, 0x10, 0x00, 0x0a];
		packet[1] = 0x20;
		hid.write(packet, 353);
		packet[1] = 0x21;
		hid.write(packet, 353);
		packet[1] = 0x22;
		hid.write(packet, 353);
		packet[1] = 0x23;
		hid.write(packet, 353);
		packet = [0xe0, 0x10, 0x62, 0x00];
		packet[3] = 0x11;
		hid.write(packet, 353);
		packet[3] = 0x22;
		hid.write(packet, 353);
		packet[3] = 0x44;
		hid.write(packet, 353);
		packet[3] = 0x88;
		hid.write(packet, 353);
		log('PWM');
	} else {
		var packet = [0xe0, 0x10, 0x00, 0x0a];
		packet[1] = 0x20;
		hid.write(packet, 353);
		packet[1] = 0x21;
		hid.write(packet, 353);
		packet[1] = 0x22;
		hid.write(packet, 353);
		packet[1] = 0x23;
		hid.write(packet, 353);
		packet = [0xe0, 0x10, 0x62, 0x00];
		packet[3] = 0x10;
		hid.write(packet, 353);
		packet[3] = 0x20;
		hid.write(packet, 353);
		packet[3] = 0x40;
		hid.write(packet, 353);
		packet[3] = 0x80;
		hid.write(packet, 353);
	}
}

function readControlPacket(index?: any, data?: any, length?: any) {
	return hid.controlTransfer(0xc0, 0x81, 0, index, data, length, 1000);
}

function sendControlPacket(index?: any, data?: any, length?: any) {
	hid.controlTransfer(0x40, 0x80, 0, index, data, length, 1000);
	hid.pause(1);
}
