export const manifest: Manifest = {
	id: 'nzxt/nzxt-kraken-z3-aio',
	name: 'NZXT Kraken Z3',
	vendor: 'nzxt',
	kind: 'cooler',
	usb: [{ vid: 0x1e71, pid: 0x3008 }],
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

const DeviceMaxLedLimit = 40;
const MinimumSpeed = 25;

const ChannelArray = [['Channel 1', 40]];
const ConnectedFans: any[] = [];

let Pump_RPM;
let Pump_Speed;
let Fan_RPM;
let Fan_Speed;
let Liquid_Temp;

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

export function init(): void {
	SetupChannels();
	BurstFans();
}

export function render(): void {
	PollFans();
	sendchannel1Colors(0);
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendchannel1Colors(0, '#000000');
	} else {
		sendchannel1Colors(0, shutdownColor);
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

	getStatus();

	const pump = 1;
	const pumprpm = Pump_RPM;
	log(`Pump RPM: ${pumprpm}`);

	if (pumprpm > 0) {
		fans.create(`Pump ${pump}`);
	}

	fans.setRpm(`Pump ${pump}`, pumprpm);

	const newSpeed = fans.normalizedLevel(`Pump ${pump}`) * 100;
	setPumpSpeed(newSpeed);

	const fan = 1;
	const fanrpm = Fan_RPM;
	log(`Fan ${fan}: ${fanrpm}rpm`);

	if (fanrpm > 0 && !ConnectedFans.includes(`Fan ${fan}`)) {
		ConnectedFans.push(`Fan ${fan}`);
		fans.create(`Fan ${fan}`);
	}

	if (ConnectedFans.includes(`Fan ${fan}`)) {
		fans.setRpm(`Fan ${fan}`, fanrpm);

		const newSpeed = fans.normalizedLevel(`Fan ${fan}`) * 100;
		SetFanSpeed(newSpeed);
	}
}

function BurstFans() {
	const BurstSpeed = 50;

	if (fans.disabled()) {
		return;
	}

	log('Bursting Fans for RPM based Detection');

	setPumpSpeed(BurstSpeed);
	SetFanSpeed(BurstSpeed);
}

function getStatus() {
	hid.write([0x74, 0x01], 64);

	do {
		const packet = hid.read([0x0], 64, 10);

		if (packet[0] == 0x75 && packet[1] == 0x01) {
			Liquid_Temp = packet[15] + packet[16] / 10;
			Pump_RPM = (packet[18] << 8) | packet[17];
			Pump_Speed = packet[19];
			Fan_RPM = (packet[24] << 8) | packet[23];
			Fan_Speed = packet[25];
			log('Reported Pump Speed: ' + Pump_Speed + ' %');
			log('Reported Fan Speed: ' + Fan_Speed + ' %');
			log('Liquid Temperature: ' + Liquid_Temp + ' °C');
		}
	} while (hid.getLastReadSize() > 0);
}

function SetFanSpeed(speed?: any) {
	const packet = [0x72, 0x02, 0x00, 0x00];

	for (let RPMBytes = 0; RPMBytes < 40; RPMBytes++) {
		const Offset = RPMBytes + 4;
		packet[Offset] = speed;
	}

	log(`Setting Kraken Fans to ${Math.round(speed)}% `);
	hid.write(packet, 64);
}

function setPumpSpeed(speed?: any) {
	const packet = [0x72, 0x01, 0x00, 0x00];

	for (let RPMBytes = 0; RPMBytes < 40; RPMBytes++) {
		const Offset = RPMBytes + 4;
		packet[Offset] = Math.max(speed, MinimumSpeed);
	}

	log(`Setting Kraken Pump to ${Math.round(speed)}% `);
	hid.write(packet, 64);
}

function StreamLightingPacketChanneled(count?: any, data?: any, channel?: any) {
	let packetNumber = 0;
	let totalLedCount = count;

	for (packetNumber = 0; packetNumber < 2; packetNumber++) {
		const ledsToSend = totalLedCount >= 60 ? 60 : totalLedCount;
		totalLedCount -= ledsToSend;

		const packet = [0x22, 0x10 | packetNumber, 0x01 << channel, 0x00];
		packet.push(...data.splice(0, ledsToSend));

		hid.write(packet, 64);
	}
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
