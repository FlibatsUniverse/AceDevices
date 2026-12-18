import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'gigabyte/gigabyte-motherboard-controller',
	name: 'GIGABYTE Motherboard LED Controller',
	vendor: 'gigabyte',
	kind: 'motherboard',
	usb: [
		{ vid: 0x048d, pid: 0x5702 },
		{ vid: 0x048d, pid: 0x8297 },
	],
	grid: [10, 10],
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
			tooltip: 'This toggles the device between displaying its canvas position, or being locked to its Forced Color',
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
			property: 'Mainboardconfig',
			group: 'lighting',
			label: 'MainBoard Configuration',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'BGR',
		},
		{
			property: 'Headerconfig',
			group: 'lighting',
			label: '12v Header Configuration',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'RGB',
		},
		{
			property: 'RGBconfig',
			group: 'lighting',
			label: 'ARGB Channel Configuration',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'GRB',
		},
		{
			property: 'ForceAllZonesActive',
			group: '',
			label: 'Force Enable All Zones',
			type: 'boolean',
			default: '0',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let Mainboardconfig: any;
declare let Headerconfig: any;
declare let RGBconfig: any;
declare let ForceAllZonesActive: any;

export function ledNames() {
	return vLedNames;
}
export function ledPositions() {
	return vLedPositions;
}
export function subdeviceController() {
	return true;
}
export function match(endpoint: HidEndpoint) {
	return (endpoint.interface === -1 || endpoint.interface === 0) && endpoint.usage === 0x00cc;
}

const ParentDeviceName = 'Gigabyte Motherboard';
let D_LED1_Count = 0;
let D_LED2_Count = 0;
let CurrentLedCount;
const vLedNames: any[] = [];
const vLedPositions: any[] = [];
let ActiveZones: any[] = [];
let Z790MA_Mode = false;

const DeviceMaxLedLimit = 240;
const DevicePerChannelLedLimit = 120;

const ChannelArray: any[] = [];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

function MainboardConfiguration() {
	return Mainboardconfig;
}

function HeaderConfiguration() {
	return Headerconfig;
}

let vDLED_Zones: any[] = [];

const MotherboardConfigs = {
	'Auto': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Led 1', MainboardConfiguration],
			0x21: ['12v Header 1', HeaderConfiguration],
			0x22: ['Led 2', MainboardConfiguration],
			0x23: ['Led 3', MainboardConfiguration],
			0x24: ['12v Header 2', HeaderConfiguration],
			0x25: ['Led 4', MainboardConfiguration],
			0x26: ['Led 5', MainboardConfiguration],
			0x27: ['Led 6', MainboardConfiguration],
		},
	},

	'B550 AORUS ELITE': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['12v Header Bottom', HeaderConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header Top', HeaderConfiguration],
		},
	},
	'B550 AORUS PRO': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['12v Header Bottom', HeaderConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header Top', HeaderConfiguration],
		},
	},
	'B550M AORUS PRO': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x21: ['12v Header Bottom', HeaderConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header Top', HeaderConfiguration],
		},
	},
	'B550I AORUS PRO AX': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
		},
		Mainboard: {
			0x20: ['Side LED 1', MainboardConfiguration],
			0x21: ['Side LED 2', MainboardConfiguration],
			0x22: ['Side LED 3', MainboardConfiguration],
			0x23: ['Side LED 4', MainboardConfiguration],
			0x24: ['12v Header', HeaderConfiguration],
		},
	},
	'B760I AORUS PRO DDR4': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Side LED 1', MainboardConfiguration],
			0x21: ['Side LED 2', MainboardConfiguration],
			0x22: ['Side LED 3', MainboardConfiguration],
			0x23: ['Side LED 4', MainboardConfiguration],
			0x24: ['12v Header', HeaderConfiguration],
		},
	},
	'B760M AORUS ELITE AX': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['12V Header 1', MainboardConfiguration],
			0x21: ['12V Header 2', HeaderConfiguration],
			0x22: ['Chipset', MainboardConfiguration],
		},
	},
	'X570 AORUS ELITE': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['12v Header Bottom', HeaderConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header Top', HeaderConfiguration],
		},
	},
	'X570 AORUS ELITE WIFI': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['12v Header Bottom', HeaderConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header Top', HeaderConfiguration],
		},
	},
	'X570 AORUS PRO WIFI': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['12v Header Bottom', HeaderConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header Top', HeaderConfiguration],
		},
	},

	'X570S I AORUS PRO AX': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['Mainboard', MainboardConfiguration],
			0x22: ['PCIe', MainboardConfiguration],
			0x23: ['South Bridge', HeaderConfiguration],
			0x24: ['12v Header', HeaderConfiguration],
		},
	},
	'X570 AORUS ULTRA': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['12v Header Bottom', HeaderConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header Top', HeaderConfiguration],
		},
	},
	'Z390 AORUS PRO-CF': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['Ram Slots/XPM Logo', MainboardConfiguration],
			0x22: ['South Bridge', MainboardConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header C1/C2', HeaderConfiguration],
		},
	},
	'Z390 AORUS MASTER-CF': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['Ram Slots/XPM Logo', MainboardConfiguration],
			0x22: ['South Bridge', MainboardConfiguration],
			0x23: ['PCIe', MainboardConfiguration],
			0x24: ['12V Header C1/C2', HeaderConfiguration],
		},
	},
	'Z690 AORUS MASTER': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {
			0x20: ['Back IO', MainboardConfiguration],
			0x21: ['12 Header 1', HeaderConfiguration],
			0x22: ['Back IO 2', MainboardConfiguration],
			0x23: ['South Bridge', MainboardConfiguration],
			0x24: ['12V Header 2', HeaderConfiguration],
		},
	},
	'Z790 AORUS MASTER': {
		ARGB: {
			'5v ARGB Header 1': 0x58,
			'5v ARGB Header 2': 0x59,
		},
		Mainboard: {},
	},
};

function CreateZone(ZoneId?: any, ZoneName?: any, ZoneConfig?: any) {
	subdevices.create(ZoneName);

	subdevices.setName(ZoneName, `${ParentDeviceName} - ${ZoneName}`);
	subdevices.setImage(ZoneName, '');
	subdevices.setSize(ZoneName, 3, 3);
	subdevices.setLeds(ZoneName, ['Led 1'], [[1, 1]]);
	ActiveZones.push({ id: ZoneId, name: ZoneName, config: ZoneConfig });
}

function InitializeZones() {
	const MotherboardName = host.motherboardName();
	let configuration = MotherboardConfigs['Auto'];

	for (let i = 0; i < ActiveZones.length; i++) {
		subdevices.remove(ActiveZones[i].name);
	}

	ActiveZones = [];

	if (!ForceAllZonesActive && MotherboardName in MotherboardConfigs) {
		configuration = MotherboardConfigs[MotherboardName];
	}

	for (const zone in configuration.Mainboard) {
		log(`Adding zone [${configuration.Mainboard[zone][0]}], Id: ${zone}`, { toFile: true });
		CreateZone(zone, ...configuration.Mainboard[zone]);
	}

	vDLED_Zones = [];

	for (const header in configuration.ARGB) {
		log(`Adding ARGB Header [${header}], Id: ${configuration.ARGB[header]}`, { toFile: true });
		ChannelArray.push([header, DevicePerChannelLedLimit]);
		vDLED_Zones.push(configuration.ARGB[header]);
	}
}

export function init(): void {
	SetMotherboardName();

	RequestConfig();

	SetDirectHeaderMode();

	InitializeZones();

	if (!Z790MA_Mode) {
		SetupChannels();
	} else {
		host.setName('Gigabyte Z790 AORUS MASTER IO Panel');
		CreateZ790IOPanel(Z790MA_Mode);
	}

	hid.pause(30);
}

const Z790_IO_Panel = {
	mapping: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],

	positioning: [
		[0, 11],
		[1, 10],
		[2, 9],
		[3, 8],
		[4, 7],
		[5, 6],
		[6, 5],

		[5, 4],
		[4, 3],
		[5, 2],
		[6, 1],
		[7, 0],
	],
	names: [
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
	],
	displayName: 'Z790 Aorus Master IO Panel',
	ledCount: 12,
	width: 12,
	height: 12,
	image: '',
};

function CreateZ790IOPanel(Enable?: any) {
	if (Enable) {
		subdevices.create('Z790IOPanel');
		subdevices.setName('Z790IOPanel', `${Z790_IO_Panel.displayName}`);
		subdevices.setImage('Z790IOPanel', Z790_IO_Panel.image);
		subdevices.setSize('Z790IOPanel', Z790_IO_Panel.width, Z790_IO_Panel.height);
		subdevices.setLeds('Z790IOPanel', Z790_IO_Panel.names, Z790_IO_Panel.positioning);
	} else {
		subdevices.remove('Z790IOPanel');
	}
}

function SendSubdeviceAsARGBchannel(SubdeviceId?: any, SubdeviceConfig?: any, ChannelId?: any, shutdown = false) {
	const RGBData: any[] = [];

	for (let iIdx = 0; iIdx < SubdeviceConfig.positioning.length; iIdx++) {
		const Led = SubdeviceConfig.positioning[iIdx];
		let col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color(SubdeviceId, Led[0], Led[1]);
		}

		RGBData.push(col[RGBConfigs[RGBconfig][0]]);
		RGBData.push(col[RGBConfigs[RGBconfig][1]]);
		RGBData.push(col[RGBConfigs[RGBconfig][2]]);
	}

	StreamDirectColors(RGBData, RGBData.length / 3, ChannelId);
}
export function onForceAllZonesActiveChanged() {
	InitializeZones();
}

export function render(): void {
	if (Z790MA_Mode) {
		for (let i = 0x20; i < 0x28; i++) {
			sendColorPacket(i, [0, 0, 0]);
			sendCommit();
		}

		SendSubdeviceAsARGBchannel('Z790IOPanel', Z790_IO_Panel, 0x58);
	} else {
		UpdateActiveZones();

		for (let channel = 0; channel < vDLED_Zones.length; channel++) {
			UpdateARGBChannels(channel);
		}
	}
}

export function shutdown() {
	if (Z790MA_Mode) {
		for (let i = 0x20; i < 0x28; i++) {
			sendColorPacket(i, [0, 0, 0]);
			sendCommit();
		}

		SendSubdeviceAsARGBchannel('Z790IOPanel', Z790_IO_Panel, 0x58, true);
	} else {
		UpdateActiveZones(true);

		for (let channel = 0; channel < vDLED_Zones.length; channel++) {
			UpdateARGBChannels(channel, true);
		}
	}
}

function UpdateActiveZones(shutdown = false) {
	for (let iIdx = 0; iIdx < ActiveZones.length; iIdx++) {
		const zone = ActiveZones[iIdx];
		let col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color(zone.name, 1, 1);
		}

		sendColorPacket(zone.id, [
			col[RGBConfigs[zone.config()][0]],
			col[RGBConfigs[zone.config()][1]],
			col[RGBConfigs[zone.config()][2]],
		]);
		sendCommit();
	}
}

const GIGABYTE_COMMAND = 0xcc;

const GIGABYTE_COMMAND_COMMIT = 0x28;
const GIGABYTE_COMMAND_SOFTWAREMODE = 0x32;
const GIGABYTE_COMMAND_ARGBLEDCOUNTS = 0x34;
const GIGABYTE_COMMAND_CONFIGTABLE = 0x60;

const GIGABYTE_COMMIT_VALUE = 0xff;

const RGBConfigs = {
	RGB: [0, 1, 2],
	RBG: [0, 2, 1],
	BGR: [2, 1, 0],
	BRG: [2, 0, 1],
	GBR: [1, 2, 0],
	GRB: [1, 0, 2],
};
const Led_Count_32 = 0;
const Led_Count_64 = 1;
const Led_Count_256 = 2;
const Led_Count_512 = 3;
const Led_Count_1024 = 4;

function Get_Led_Def(count?: any) {
	if (count <= 32) {
		return Led_Count_32;
	} else if (count <= 64) {
		return Led_Count_64;
	} else if (count <= 256) {
		return Led_Count_256;
	} else if (count <= 512) {
		return Led_Count_512;
	} else if (count <= 1024) {
		return Led_Count_1024;
	}
}

function SetDirectHeaderMode() {
	const packet = [GIGABYTE_COMMAND, GIGABYTE_COMMAND_SOFTWAREMODE, 1 | 2];
	hid.sendReport(packet, 64);
}

function SetMotherboardName() {
	const MotherboardName = host.motherboardName();

	if (MotherboardName !== 'Unknown') {
		host.setName(`Gigabyte ${MotherboardName} Controller`);
	}
}

function UpdateARGBChannels(Channel?: any, shutdown = false) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();

	if (leds.count() !== CurrentLedCount) {
		CurrentLedCount = leds.count();
		SetLedCounts();
	}

	let RGBData: any[] = [];
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', RGBconfig);
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 80;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);

		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', RGBconfig);
	} else if (shutdown) {
		RGBData = leds.colorArray(shutdownColor, ChannelLedCount, 'Inline', RGBconfig);
	} else {
		RGBData = componentChannel.getColors('Inline', RGBconfig);
	}

	StreamDirectColors(RGBData, ChannelLedCount, vDLED_Zones[Channel]);
}

function StreamDirectColors(RGBData?: any, LedCount?: any, ChannelIdx?: any) {
	let ledsSent = 0;
	const Packet_Max_LED_Count = 19;

	while (LedCount > 0) {
		const ledsToSend = Math.min(Packet_Max_LED_Count, LedCount);
		LedCount -= ledsToSend;
		sendDirectPacket(ChannelIdx, ledsSent * 3, ledsToSend * 3, RGBData.splice(0, ledsToSend * 3));
		ledsSent += ledsToSend;
	}
}

function SetLedCounts() {
	const Channel1Leds = leds.channel(ChannelArray[0][0]).LedCount();
	const Channel1Enum = Get_Led_Def(Channel1Leds);

	const Channel2Leds = leds.channel(ChannelArray[1][0]).LedCount();
	const Channel2Enum = Get_Led_Def(Channel2Leds);

	const LedMask = Channel1Enum | (Channel2Enum << 4);

	log(`Channel 1 Led Counts: ${Channel1Leds} [${Channel1Enum}]`, { toFile: true });
	log(`Channel 2 Led Counts: ${Channel2Leds} [${Channel2Enum}]`, { toFile: true });
	log(`Led Enum Mask: ${LedMask}`, { toFile: true });

	const packet = [GIGABYTE_COMMAND, GIGABYTE_COMMAND_ARGBLEDCOUNTS, LedMask];

	hid.sendReport(packet, 64);
}

function sendDirectPacket(channel?: any, start?: any, count?: any, data?: any) {
	let packet: any[] = [];
	packet[0] = GIGABYTE_COMMAND;
	packet[1] = channel;
	packet[2] = start & 0xff;
	packet[3] = start >> 8;
	packet[4] = count;
	packet = packet.concat(data);

	hid.sendReport(packet, 64);
}

function sendColorPacket(zone?: any, data?: any) {
	const Mode = 1;

	let packet: any[] = [];

	packet[0x00] = GIGABYTE_COMMAND;
	packet[0x01] = zone;
	packet[0x02] = 2 ** Math.abs(0x20 - zone);
	packet[0x03] = 0;
	packet[0x04] = 0;
	packet[0x0b] = Mode;
	packet[0x0c] = 0x5a;
	packet[0x0d] = 0x00;
	packet = packet.concat(data);

	hid.sendReport(packet, 64);
}

function sendCommit() {
	const packet = [GIGABYTE_COMMAND, GIGABYTE_COMMAND_COMMIT, GIGABYTE_COMMIT_VALUE];
	hid.sendReport(packet, 64);
}

let config = [GIGABYTE_COMMAND];

function RequestConfig() {
	const packet = [GIGABYTE_COMMAND, GIGABYTE_COMMAND_CONFIGTABLE];
	hid.sendReport(packet, 64);

	config = hid.getReport(config, 64);

	const product = config[1];
	log(`Product Id: ${product}`);

	const device_number = config[2];
	log(`Device Id: ${device_number}`);

	const ledCount = config[8];
	D_LED1_Count = Get_Led_Def(ledCount & 0x0f);
	D_LED2_Count = Get_Led_Def(ledCount & 0xf0);
	log(`D_Led1 Led Count: ${ledCount & 0x0f}, ENUM: ${D_LED1_Count}`);
	log(`D_Led1 Led Count: ${ledCount & 0xf0}, ENUM: ${D_LED2_Count}`);

	const Firmware = `${config[4]}.${config[5]}.${config[6]}.${config[7]}`;
	log(`Firmware Version ${Firmware}`, { toFile: true });
	log(`Developed on Firmware ${'2.0.10.0'}`);

	let description = '';

	for (let i = 0; i < 28; i++) {
		description += String.fromCharCode(config[i + 12]);
	}

	log(`Device Description: ${description}`, { toFile: true });
	log(`Config Table`, { toFile: true });

	for (let i = 0; i < config.length; i = i + 8) {
		log(config.slice(i, i + 8), { toFile: true });
	}

	if (description.includes('IT5702-Z790MA')) {
		log(`Z790MA Board detected. Swapping Protocol Type`);
		Z790MA_Mode = true;
	}
}
