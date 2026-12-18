export const manifest: Manifest = {
	id: 'coolermaster/cooler-master-gen2-led-controller-a1',
	name: 'Cooler Master Gen2 LED Controller A1',
	vendor: 'coolermaster',
	kind: 'cooler',
	usb: [
		{ vid: 0x2516, pid: 0x0173 },
		{ vid: 0x2516, pid: 0x01c9 },
	],
	grid: [1, 1],
	conflicts: ['MasterPlusApp.exe'],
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
			property: 'GenCh1',
			label: 'Channel 1 Mode',
			type: 'combobox',
			values: ['GEN1', 'GEN2'],
			default: 'GEN1',
			tooltip: 'GEN2 will ONLY work with daisy-chained Cooler Master GEN2 devices!',
		},
		{
			property: 'GenCh2',
			label: 'Channel 2 Mode',
			type: 'combobox',
			values: ['GEN1', 'GEN2'],
			default: 'GEN1',
			tooltip: 'GEN2 will ONLY work with daisy-chained Cooler Master GEN2 devices!',
		},
		{
			property: 'GenCh3',
			label: 'Channel 3 Mode',
			type: 'combobox',
			values: ['GEN1', 'GEN2'],
			default: 'GEN1',
			tooltip: 'GEN2 will ONLY work with daisy-chained Cooler Master GEN2 devices!',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let GenCh1: any;
declare let GenCh2: any;
declare let GenCh3: any;

export function subdeviceController() {
	return true;
}

const Gen1ChLedLimit = 60;
const Gen2ChLedLimit = 80;
const ChannelArray = ['Channel 1', 'Channel 2', 'Channel 3'];
let savedGenCh1;
let savedGenCh2;
let savedGenCh3;

function SetupChannels(init = false) {
	let DeviceLedLimit = 0;

	for (let i = 0; i < ChannelArray.length; i++) {
		const ChannelGen = i == 0 ? GenCh1 : i == 1 ? GenCh2 : GenCh3;
		const ChMaxLeds = ChannelGen == 'GEN1' ? Gen1ChLedLimit : Gen2ChLedLimit;

		if (!init) {
			leds.removeChannel(ChannelArray[i]);
		}

		leds.addChannel(ChannelArray[i], ChMaxLeds, ChMaxLeds);
		DeviceLedLimit += ChMaxLeds;

		const packet: any[] = [];
		packet[0] = 0x00;
		packet[1] = 0x80;

		if (ChannelGen == 'GEN2') {
			for (let Packets = 0; Packets <= 3; Packets++) {
				packet[2] = Packets == 2 ? 0xb2 : Packets == 3 ? 0x07 : 0x0b;
				packet[3] = Packets == 1 ? 0x02 : Packets == 2 ? 0x02 : 0x01;
				packet[4] = 1 << i;
				hid.write(packet, 65);
			}
		} else {
			packet[2] = 0x0b;
			packet[3] = 0x01;
			packet[4] = 1 << i;
			hid.write(packet, 65);

			packet[2] = 0x06;
			hid.write(packet, 65);
		}
	}

	leds.setLimit(DeviceLedLimit);
}

const vKeyNames: any[] = [];
const vKeyPositions: any[] = [];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	hid.write([0x00, 0x80, 0x01, 0x02, 0x01], 65);
	hid.write([0x00, 0x00, 0x09, 0xff, 0xff, 0x90], 65);
	hid.write([0x00, 0x01, 0x09], 65);
	hid.write([0x00, 0x82, 0x09], 65);
	savedGenCh1 = GenCh1;
	savedGenCh2 = GenCh2;
	savedGenCh3 = GenCh3;
	SetupChannels(true);
	setLEDCounts();
}

export function shutdown() {
	SendChannel(0, true, savedGenCh1 == 'GEN1' ? false : true);
	SendChannel(1, true, savedGenCh2 == 'GEN1' ? false : true);
	SendChannel(2, true, savedGenCh3 == 'GEN1' ? false : true);
}

function setLEDCounts() {
	for (let Channel = 0; Channel < ChannelArray.length; Channel++) {
		const initPacket = [0x00, 0x80, 0x06, 0x02, Channel + 1, 0x08, 0x07];
		const LEDCountPacket = [0x00, 0x80, 0x06, 0x02, Channel + 1, 0x01, 0x3c];
		hid.write(initPacket, 65);
		hid.write(LEDCountPacket, 65);
	}
}

function SendChannel(Channel?: any, shutdown = false, GEN2 = false) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel]).ledCount;
	const componentChannel = leds.channel(ChannelArray[Channel]);

	let RGBData: any[] = [];

	if (shutdown) {
		RGBData = leds.colorArray(shutdownColor, ChannelLedCount, 'Inline');
	} else if (LightingMode == 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = GEN2 ? Gen2ChLedLimit : Gen1ChLedLimit;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel], ChannelLedCount);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = componentChannel.getColors('Inline');
	}

	if (!GEN2 || leds.count() === 0) {
		for (var Packets = 0; Packets <= 2; Packets++) {
			var packet: any[] = [];
			packet[0] = 0x00;

			if (Packets == 0) {
				packet[1] = 0x00;
				packet[2] = 0x09;
				packet[3] = 1 << Channel;
				packet[4] = 0x00;
				packet[5] = 0x90;
				packet = packet.concat(RGBData.splice(0, 59));
			} else {
				packet[1] = Packets == 1 ? 0x01 : 0x82;
				packet[2] = 0x09;
				packet = packet.concat(RGBData.splice(0, 62));
			}

			hid.write(packet, 65);
		}

		hid.pause(4);
	} else {
		const components = leds.channel(ChannelArray[Channel]).getComponentNames();
		const componentCount = components.length;

		for (let currComp = 0; currComp < componentCount; currComp++) {
			const DeviceRGBData = RGBData.splice(
				0,
				leds.channel(ChannelArray[Channel]).getComponentData(components[currComp]).LedCount * 3,
			);

			for (var Packets = 0; Packets <= 2; Packets++) {
				var packet: any[] = [];
				packet[0] = 0x00;

				if (Packets == 0) {
					packet[1] = 0x00;
					packet[2] = 0x09;
					packet[3] = 1 << Channel;
					packet[4] = 1 << currComp;
					packet[5] = 0x90;
					packet = packet.concat(DeviceRGBData.splice(0, 59));
				} else {
					packet[1] = Packets == 1 ? 0x01 : 0x82;
					packet[2] = 0x09;
					packet = packet.concat(DeviceRGBData.splice(0, 62));
				}

				hid.write(packet, 65);
			}

			hid.pause(4);
		}
	}
}

export function render(): void {
	if (savedGenCh1 != GenCh1 || savedGenCh2 != GenCh2 || savedGenCh3 != GenCh3) {
		savedGenCh1 = GenCh1;
		savedGenCh2 = GenCh2;
		savedGenCh3 = GenCh3;
		SetupChannels();
	}

	SendChannel(0, false, savedGenCh1 == 'GEN1' ? false : true);
	SendChannel(1, false, savedGenCh2 == 'GEN1' ? false : true);
	SendChannel(2, false, savedGenCh3 == 'GEN1' ? false : true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
