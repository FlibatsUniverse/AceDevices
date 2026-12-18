import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-motherboard-controller',
	name: 'ASUS Aura Motherboard Controller',
	vendor: 'asus',
	kind: 'motherboard',
	usb: [
		{ vid: 0x0b05, pid: 0x18f3 },
		{ vid: 0x0b05, pid: 0x19af },
		{ vid: 0x0b05, pid: 0x1939 },
	],
	grid: [15, 1],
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
			property: 'Mainboardconfig',
			group: 'lighting',
			label: 'MainBoard Configuration',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'RGB',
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
			default: 'RGB',
		},
		{
			property: 'disableRGBHeaders',
			group: '',
			label: 'Disable 12v Headers',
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
declare let disableRGBHeaders: any;

export function ledNames() {
	return vLedNames;
}
export function ledPositions() {
	return vLedPositions;
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}

export function ondisableRGBHeadersChanged() {
	if (disableRGBHeaders) {
		for (let i = 0; i < HeaderArray.length; i++) {
			subdevices.remove(HeaderArray[i]);
		}

		HeaderArray = [];
	} else {
		Create12vHeaders();
	}
}

function SetupChannels() {
	leds.setLimit(Device_ChannelLedLimit * DeviceInfo.ARGBChannelCount);

	for (let i = 0; i < DeviceInfo.ARGBChannelCount; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

const ParentDeviceName = 'ASUS AURA LED Controller';

const RGBConfigs = {
	RGB: [0, 1, 2],
	RBG: [0, 2, 1],
	BGR: [2, 1, 0],
	BRG: [2, 0, 1],
	GBR: [1, 2, 0],
	GRB: [1, 0, 2],
};

const ChannelArray: any[] = [];
let HeaderArray: any[] = [];
let vLedNames: any[] = [];
let vLedPositions: any[] = [];

const Device_ChannelLedLimit = 120;
const Device_PacketLedLimit = 20;
const Device_PulseLedCount = 40;

const Device_Write_Length = 65;
const Device_Read_Length = 65;

const ASUS_COMMAND = 0xec;
const ASUS_COMMAND_SETMODE = 0x35;
const ASUS_COMMAND_CONFIG = 0xb0;
const ASUS_COMMAND_DIRECTCONTROL = 0x40;
const ASUS_COMMAND_FIRMWARE = 0x82;

const ASUS_RESPONSE_FIRMWARE = 0x02;
const ASUS_RESPONSE_CONFIGTABLE = 0x30;

const ASUS_CONFIG_ARGB_CHANNELS = 0x06;
const ASUS_CONFIG_MAINBOARD_LEDS = 31;
const ASUS_CONFIG_12V_HEADERS = 33;

const ASUS_MAINBOARD_DIRECTIDX = 4;
const ASUS_MODE_DIRECT = 0xff;

const ConfigurationOverrides = {
	'AULA3-AR32-0207': { MainboardCount: 3, ARGBChannelCount: 3, RGBHeaderCount: 1 },

	'AULA3-AR32-0213': { MainboardCount: 2, ARGBChannelCount: 3, RGBHeaderCount: 1 },
	'AULA3-AR32-0218': { MainboardCount: 5, ARGBChannelCount: 3, RGBHeaderCount: 1 },
	'Asus ROG MAXIMUS Z690 EXTREME GLACIAL': {
		MainboardCount: 7,
		ARGBChannelCount: 4,
		RGBHeaderCount: 1,
		polymoOverride: true,
	},

	'TUF GAMING X570-PRO (WI-FI)': { MainboardCount: 3, ARGBChannelCount: 1, RGBHeaderCount: 2 },
	'PRIME Z790-A Wifi': { MainboardCount: 3, ARGBChannelCount: 3, RGBHeaderCount: 1 },
};

const DeviceInfo = {
	Model: 'Unknown',
	ConfigTable: [ASUS_COMMAND, ASUS_COMMAND_CONFIG],
	MainChannelLedCount: 0,
	ARGBChannelCount: 0,
	MainBoardLedCount: 0,
	RGBHeaderCount: 0,
	PolymoSupport: 0,
};

export function init(): void {
	SetMotherboardName();

	FetchFirmwareVersion();

	const ValidConfig = FetchConfigTable();

	if (ValidConfig) {
		ParseConfigTable();
	}

	CreatePolymoSubdevice();
	CreateMainBoardLeds();

	if (!disableRGBHeaders) {
		Create12vHeaders();
	}

	SetChannelModeDirect(0);

	if (DeviceInfo.PolymoSupport) {
		for (let channel = 1; channel < DeviceInfo.ARGBChannelCount + 2; channel++) {
			SetChannelModeDirect(channel);
			ChannelArray.push([`Channel ${channel}`, Device_ChannelLedLimit]);
		}
	} else {
		for (let channel = 1; channel < DeviceInfo.ARGBChannelCount + 1; channel++) {
			SetChannelModeDirect(channel);
			ChannelArray.push([`Channel ${channel}`, Device_ChannelLedLimit]);
		}
	}

	SetupChannels();
}

export function shutdown() {
	SendMainBoardLeds(true);

	if (DeviceInfo.PolymoSupport) {
		sendPolymoColors(true);

		for (let channel = 0; channel < DeviceInfo.ARGBChannelCount; channel++) {
			SendARGBChannel(channel, true, true);
		}
	} else {
		for (let channel = 0; channel < DeviceInfo.ARGBChannelCount; channel++) {
			SendARGBChannel(channel, false, true);
		}
	}
}

export function render(): void {
	SendMainBoardLeds();

	if (DeviceInfo.PolymoSupport) {
		sendPolymoColors();

		for (let channel = 0; channel < DeviceInfo.ARGBChannelCount; channel++) {
			SendARGBChannel(channel, true);
		}
	} else {
		for (let channel = 0; channel < DeviceInfo.ARGBChannelCount; channel++) {
			SendARGBChannel(channel);
		}
	}
}

const polymoDevice = {
	Names: [
		'ROG Logo LED 1',
		'ROG Logo LED 2',
		'ROG Logo LED 3',
		'ROG Logo LED 4',
		'ROG Logo LED 5',
		'ROG Logo LED 6',
		'ROG Logo LED 7',
		'ROG Logo LED 8',
		'ROG Logo LED 9',
		'ROG Logo LED 10',
		'ROG Logo LED 11',
		'Hero LED 1',
		'Hero LED 2',
		'Hero LED 3',
		'Hero LED 4',
		'Hero LED 5',
		'Hero LED 6',
		'Hero LED 7',
		'Hero LED 8',
	],
	Positions: [
		[3, 0],
		[3, 1],
		[3, 2],
		[3, 3],
		[3, 4],
		[3, 5],
		[3, 6],
		[3, 7],
		[3, 8],
		[3, 9],
		[3, 10],
		[0, 11],
		[1, 11],
		[2, 11],
		[3, 11],
		[4, 11],
		[5, 11],
		[6, 11],
		[7, 11],
	],
};

function CreatePolymoSubdevice() {
	if (DeviceInfo.PolymoSupport) {
		subdevices.create('Polymo');
		subdevices.setName('Polymo', `${host.motherboardName()} - Polymo Panel`);
		subdevices.setSize('Polymo', 8, 12);
		subdevices.setLeds('Polymo', polymoDevice.Names, polymoDevice.Positions);
	}
}

function sendPolymoColors(shutdown = false) {
	const RGBData: any[] = [];

	for (let polymoLEDs = 0; polymoLEDs < polymoDevice.Positions.length; polymoLEDs++) {
		const iX = polymoDevice.Positions[polymoLEDs][0];
		const iY = polymoDevice.Positions[polymoLEDs][1];
		let color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode == 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = subdevices.color('Polymo', iX, iY);
		}
		const ledIdx = polymoLEDs * 3;
		RGBData[ledIdx] = color[0];
		RGBData[ledIdx + 1] = color[1];
		RGBData[ledIdx + 2] = color[2];
	}

	StreamDirectColors(0, RGBData, polymoDevice.Positions.length);
}

function SetMotherboardName() {
	const MotherboardName = host.motherboardName();

	if (MotherboardName != 'Unknown') {
		host.setName(`Asus ${MotherboardName} Controller`);
	}
}

function CreateMainBoardLeds() {
	vLedNames = [];
	vLedPositions = [];

	for (let i = 0; i < DeviceInfo.MainChannelLedCount; i++) {
		vLedNames.push(`Led ${i}`);
		vLedPositions.push([i, 0]);
	}

	host.setSize([DeviceInfo.MainChannelLedCount, 1]);
	leds.setControllable(vLedNames, vLedPositions);
}

function Create12vHeaders() {
	for (let i = 0; i < HeaderArray.length; i++) {
		subdevices.remove(HeaderArray[i]);
	}

	HeaderArray = [];

	for (let headerIdx = 0; headerIdx < DeviceInfo.RGBHeaderCount; headerIdx++) {
		const HeaderName = `12V Header ${headerIdx + 1}`;
		HeaderArray.push(HeaderName);

		subdevices.create(HeaderName);

		subdevices.setName(HeaderName, `${ParentDeviceName} - ${HeaderName}`);
		subdevices.setImage(HeaderName, '');
		subdevices.setSize(HeaderName, 3, 3);
		subdevices.setLeds(HeaderName, ['12v RGB Header'], [[1, 1]]);
	}
}

function SendMainBoardLeds(shutdown = false) {
	let [RGBData, TotalLedCount]: any = FetchMainBoardColors(shutdown);

	const [HeaderRGBData, HeaderLedCount] = Fetch12VHeaderColors(shutdown);

	RGBData.push(...(HeaderRGBData as any[]));
	TotalLedCount += HeaderLedCount;

	StreamDirectColors(ASUS_MAINBOARD_DIRECTIDX, RGBData, TotalLedCount);
}

function FetchMainBoardColors(shutdown = false) {
	const RGBData: any[] = [];
	let TotalLedCount = 0;

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}

		RGBData[iIdx * 3] = col[RGBConfigs[Mainboardconfig][0]];
		RGBData[iIdx * 3 + 1] = col[RGBConfigs[Mainboardconfig][1]];
		RGBData[iIdx * 3 + 2] = col[RGBConfigs[Mainboardconfig][2]];
		TotalLedCount += 1;
	}

	return [RGBData, TotalLedCount];
}

function Fetch12VHeaderColors(shutdown = false) {
	const RGBData: any[] = [];
	let TotalLedCount = 0;

	for (let iIdx = 0; iIdx < DeviceInfo.RGBHeaderCount; iIdx++) {
		let col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color(HeaderArray[iIdx], 1, 1);
		}

		RGBData[iIdx * 3] = col[RGBConfigs[Headerconfig][0]];
		RGBData[iIdx * 3 + 1] = col[RGBConfigs[Headerconfig][1]];
		RGBData[iIdx * 3 + 2] = col[RGBConfigs[Headerconfig][2]];
		TotalLedCount += 1;
	}

	return [RGBData, TotalLedCount];
}

function SendARGBChannel(ChannelIdx?: any, polymo = false, shutdown = false) {
	let ChannelLedCount = leds.channel(ChannelArray[ChannelIdx][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[ChannelIdx][0]);

	let RGBData: any[] = [];

	if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', RGBconfig);
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = Device_PulseLedCount;

		const pulseColor = leds.channelPulseColor(ChannelArray[ChannelIdx][0], ChannelLedCount);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', RGBconfig);
	} else if (shutdown) {
		RGBData = leds.colorArray(shutdownColor, ChannelLedCount, 'Inline', RGBconfig);
	} else {
		RGBData = leds.channel(ChannelArray[ChannelIdx][0]).getColors('Inline', RGBconfig);
	}

	if (polymo) {
		StreamDirectColors(ChannelIdx + 1, RGBData, ChannelLedCount);
	} else {
		StreamDirectColors(ChannelIdx, RGBData, ChannelLedCount);
	}
}

function SetChannelModeDirect(ChannelIdx?: any) {
	if (ChannelIdx == 0) {
		log(`Setting Mainboard to Direct Mode`);
	} else {
		log(`Setting Channel ${ChannelIdx} to Direct Mode`);
	}

	const packet = [ASUS_COMMAND, ASUS_COMMAND_SETMODE, ChannelIdx, 0x00, 0x00, ASUS_MODE_DIRECT];
	hid.write(packet, Device_Write_Length);
}

function StreamDirectColors(ChannelIdx?: any, RGBData?: any, LedCount?: any) {
	let ledsSent = 0;
	let isApplyPacket = false;
	LedCount = Math.min(LedCount, Device_ChannelLedLimit);

	while (LedCount > 0) {
		const ledsToSend = Math.min(LedCount, Device_PacketLedLimit);
		LedCount -= ledsToSend;

		isApplyPacket = LedCount == 0;
		SendDirectPacket(ChannelIdx, ledsSent, ledsToSend, RGBData.splice(0, ledsToSend * 3), isApplyPacket);
		ledsSent += ledsToSend;
	}
}

function SendDirectPacket(channel?: any, start?: any, count?: any, data?: any, apply?: any) {
	const packet: any[] = [];
	packet[0] = ASUS_COMMAND;
	packet[1] = ASUS_COMMAND_DIRECTCONTROL;
	packet[2] = apply ? 0x80 | channel : channel;
	packet[3] = start;
	packet[4] = count;
	packet.push(...data);

	hid.write(packet, Device_Write_Length);
}

function FetchConfigTable() {
	ClearReadBuffer();

	const packet = [ASUS_COMMAND, ASUS_COMMAND_CONFIG];
	hid.write(packet, Device_Write_Length);

	const data = hid.read([0x00], Device_Read_Length);

	if (data[1] === ASUS_RESPONSE_CONFIGTABLE) {
		DeviceInfo.ConfigTable = data;
		log('Config Table', { toFile: true });

		for (let i = 0; i < DeviceInfo.ConfigTable.length; i += 8) {
			log(DeviceInfo.ConfigTable.slice(i, i + 8), { toFile: true });
		}

		return true;
	}

	log('Failed to Read Config Table', { toFile: true });

	return false;
}

function ParseConfigTable() {
	let polymoOverride = false;

	for (const config in ConfigurationOverrides) {
		if (DeviceInfo.Model.localeCompare(config) == 0 || host.motherboardName() == config) {
			polymoOverride = LoadOverrideConfiguration(config);

			return;
		}
	}

	if (DeviceInfo.ConfigTable[ASUS_CONFIG_ARGB_CHANNELS] === 4 && polymoOverride === false) {
		DeviceInfo.ARGBChannelCount = DeviceInfo.ConfigTable[ASUS_CONFIG_ARGB_CHANNELS] - 1;
		log(`ARGB channel Count ${DeviceInfo.ARGBChannelCount} `, { toFile: true });
		DeviceInfo.PolymoSupport = 1;
		log('Motherboard has a Polymo Panel.');
	} else {
		DeviceInfo.ARGBChannelCount = DeviceInfo.ConfigTable[ASUS_CONFIG_ARGB_CHANNELS];
		log(`ARGB channel Count ${DeviceInfo.ARGBChannelCount} `, { toFile: true });
	}

	if (DeviceInfo.ConfigTable[ASUS_CONFIG_12V_HEADERS] === 3) {
		log(
			'Config Table Returned 3 12 Volt Headers. Board most likely does not have 3 12 Volt Headers. Adjusting counts.',
		);

		DeviceInfo.MainChannelLedCount = DeviceInfo.ConfigTable[ASUS_CONFIG_MAINBOARD_LEDS] - 1;
		log(`MainBoard Led Count ${DeviceInfo.MainChannelLedCount} `, { toFile: true });

		DeviceInfo.RGBHeaderCount = 1;
		log(`12V Header Count ${DeviceInfo.RGBHeaderCount} `, { toFile: true });
	} else {
		DeviceInfo.MainChannelLedCount =
			DeviceInfo.ConfigTable[ASUS_CONFIG_MAINBOARD_LEDS] - DeviceInfo.ConfigTable[ASUS_CONFIG_12V_HEADERS];
		log(`MainBoard Led Count ${DeviceInfo.MainChannelLedCount} `, { toFile: true });

		DeviceInfo.RGBHeaderCount = DeviceInfo.ConfigTable[ASUS_CONFIG_12V_HEADERS];
		log(`12V Header Count ${DeviceInfo.RGBHeaderCount} `, { toFile: true });
	}

	if (DeviceInfo.MainChannelLedCount >= DeviceInfo.RGBHeaderCount) {
		DeviceInfo.MainBoardLedCount = DeviceInfo.MainChannelLedCount - DeviceInfo.RGBHeaderCount;
	}
}

function LoadOverrideConfiguration(DeviceName?: any) {
	const configuration = ConfigurationOverrides[DeviceName];
	log(`Using Config Override for Model: ${DeviceName}`, { toFile: true });

	DeviceInfo.ARGBChannelCount = configuration.ARGBChannelCount;
	log(`ARGB channel Count ${DeviceInfo.ARGBChannelCount} `, { toFile: true });

	DeviceInfo.MainChannelLedCount = configuration.MainboardCount;
	log(`MainBoard Led Count ${DeviceInfo.MainChannelLedCount} `, { toFile: true });

	DeviceInfo.RGBHeaderCount = configuration.RGBHeaderCount;
	log(`12V Header Count ${DeviceInfo.RGBHeaderCount} `, { toFile: true });

	if (configuration.polymoOverride) {
		return configuration.polymoOverride;
	}

	return false;
}

function FetchFirmwareVersion() {
	ClearReadBuffer();

	const packet = [ASUS_COMMAND, ASUS_COMMAND_FIRMWARE];
	hid.write(packet, Device_Write_Length);

	const data = hid.read([0x00], Device_Read_Length);

	if (data[1] == ASUS_RESPONSE_FIRMWARE) {
		DeviceInfo.Model = '';

		for (let i = 2; i < 18; i++) {
			DeviceInfo.Model += String.fromCharCode(data[i]);
		}

		log(`Found Device Model: ${DeviceInfo.Model}`, { toFile: true });

		return true;
	}

	log('Failed to Fetch Firmware Version', { toFile: true });

	return false;
}

function ClearReadBuffer(timeout = 10) {
	let count = 0;
	const readCounts: any[] = [];
	hid.flush();

	while (hid.getLastReadSize() > 0) {
		hid.read([0x00], Device_Read_Length, timeout);
		count++;
		readCounts.push(hid.getLastReadSize());
	}
}
