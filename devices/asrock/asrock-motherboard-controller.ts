import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asrock/asrock-motherboard-controller',
	name: 'Asrock Motherboard',
	vendor: 'asrock',
	kind: 'motherboard',
	usb: [{ vid: 0x26ce, pid: 0x01a2 }],
	grid: [22, 14],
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
			property: 'Zone1Color',
			group: 'lighting',
			label: '12v RGB Header 1 Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'Zone1Mode',
			group: 'lighting',
			label: '12v RGB Header 1 Mode',
			type: 'combobox',
			values: [
				'Off',
				'Static',
				'Breathing',
				'Strobe',
				'Spectrum Cycle',
				'Wave',
				'Spring',
				'Stack',
				'Cram',
				'Scan',
				'Neon',
				'Water',
				'Rainbow',
			],
			default: 'Static',
		},
		{
			property: 'Zone1Speed',
			group: 'lighting',
			label: '12v RGB Header 1 Speed',
			type: 'number',
			min: '0',
			max: '255',
			default: '80',
		},
		{
			property: 'Zone2Color',
			group: 'lighting',
			label: '12v RGB Header 2 Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'Zone2Mode',
			group: 'lighting',
			label: '12v RGB Header 2 Mode',
			type: 'combobox',
			values: [
				'Off',
				'Static',
				'Breathing',
				'Strobe',
				'Spectrum Cycle',
				'Wave',
				'Spring',
				'Stack',
				'Cram',
				'Scan',
				'Neon',
				'Water',
				'Rainbow',
			],
			default: 'Static',
		},
		{
			property: 'Zone2Speed',
			group: 'lighting',
			label: '12v RGB Header 2 Speed',
			type: 'number',
			min: '0',
			max: '255',
			default: '80',
		},
		{
			property: 'Zone3Color',
			group: 'lighting',
			label: '5v ARGB Header 1 Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'Zone3Mode',
			group: 'lighting',
			label: '5v ARGB Header 1 Mode',
			type: 'combobox',
			values: [
				'Off',
				'Static',
				'Breathing',
				'Strobe',
				'Spectrum Cycle',
				'Wave',
				'Spring',
				'Stack',
				'Cram',
				'Scan',
				'Neon',
				'Water',
				'Rainbow',
			],
			default: 'Static',
		},
		{
			property: 'Zone3Speed',
			group: 'lighting',
			label: '5v ARGB Header 2 Speed',
			type: 'number',
			min: '0',
			max: '255',
			default: '80',
		},
		{
			property: 'Zone4Color',
			group: 'lighting',
			label: '5v ARGB Header 2 Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'Zone4Mode',
			group: 'lighting',
			label: '5v ARGB Header 2 Mode',
			type: 'combobox',
			values: [
				'Off',
				'Static',
				'Breathing',
				'Strobe',
				'Spectrum Cycle',
				'Wave',
				'Spring',
				'Stack',
				'Cram',
				'Scan',
				'Neon',
				'Water',
				'Rainbow',
			],
			default: 'Static',
		},
		{
			property: 'Zone4Speed',
			group: 'lighting',
			label: '5v ARGB Header 2 Speed',
			type: 'number',
			min: '0',
			max: '255',
			default: '80',
		},
		{
			property: 'Zone5Color',
			group: 'lighting',
			label: 'PCH Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'Zone5Mode',
			group: 'lighting',
			label: 'PCH Mode',
			type: 'combobox',
			values: [
				'Off',
				'Static',
				'Breathing',
				'Strobe',
				'Spectrum Cycle',
				'Wave',
				'Spring',
				'Stack',
				'Cram',
				'Scan',
				'Neon',
				'Water',
				'Rainbow',
			],
			default: 'Static',
		},
		{
			property: 'Zone5Speed',
			group: 'lighting',
			label: 'IO Speed',
			type: 'number',
			min: '0',
			max: '255',
			default: '80',
		},
		{
			property: 'Zone6Color',
			group: 'lighting',
			label: 'IO Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'Zone6Mode',
			group: 'lighting',
			label: 'IO Mode',
			type: 'combobox',
			values: [
				'Off',
				'Static',
				'Breathing',
				'Strobe',
				'Spectrum Cycle',
				'Wave',
				'Spring',
				'Stack',
				'Cram',
				'Scan',
				'Neon',
				'Water',
				'Rainbow',
			],
			default: 'Static',
		},
		{
			property: 'Zone6Speed',
			group: 'lighting',
			label: 'IO Speed',
			type: 'number',
			min: '0',
			max: '255',
			default: '80',
		},
		{
			property: 'Zone7Color',
			group: 'lighting',
			label: 'PCB Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'Zone7Mode',
			group: 'lighting',
			label: 'PCB Mode',
			type: 'combobox',
			values: [
				'Off',
				'Static',
				'Breathing',
				'Strobe',
				'Spectrum Cycle',
				'Wave',
				'Spring',
				'Stack',
				'Cram',
				'Scan',
				'Neon',
				'Water',
				'Rainbow',
			],
			default: 'Static',
		},
		{
			property: 'Zone7Speed',
			group: 'lighting',
			label: 'PCB Speed',
			type: 'number',
			min: '0',
			max: '255',
			default: '80',
		},
		{
			property: 'Zone8Color',
			group: 'lighting',
			label: 'Audio Color',
			min: '0',
			max: '360',
			type: 'color',
			default: '#009bde',
		},
		{
			property: 'Zone8Mode',
			group: 'lighting',
			label: 'Audio Mode',
			type: 'combobox',
			values: [
				'Off',
				'Static',
				'Breathing',
				'Strobe',
				'Spectrum Cycle',
				'Wave',
				'Spring',
				'Stack',
				'Cram',
				'Scan',
				'Neon',
				'Water',
				'Rainbow',
			],
			default: 'Static',
		},
		{
			property: 'Zone8Speed',
			group: 'lighting',
			label: 'Audio Speed',
			type: 'number',
			min: '0',
			max: '255',
			default: '80',
		},
		{
			property: 'ARGBMode',
			group: '',
			label: 'Canvas Support',
			type: 'boolean',
			default: 'true',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let Mainboardconfig: any;
declare let Headerconfig: any;
declare let RGBconfig: any;
declare let Zone1Color: any;
declare let Zone1Mode: any;
declare let Zone1Speed: any;
declare let Zone2Color: any;
declare let Zone2Mode: any;
declare let Zone2Speed: any;
declare let Zone3Color: any;
declare let Zone3Mode: any;
declare let Zone3Speed: any;
declare let Zone4Color: any;
declare let Zone4Mode: any;
declare let Zone4Speed: any;
declare let Zone5Color: any;
declare let Zone5Mode: any;
declare let Zone5Speed: any;
declare let Zone6Color: any;
declare let Zone6Mode: any;
declare let Zone6Speed: any;
declare let Zone7Color: any;
declare let Zone7Mode: any;
declare let Zone7Speed: any;
declare let Zone8Color: any;
declare let Zone8Mode: any;
declare let Zone8Speed: any;
declare let ARGBMode: any;

const vARGBLedNames: any[] = [];

const vARGBLedPositions: any[] = [];
const RGBConfigs = {
	RGB: [0, 1, 2],
	RBG: [0, 2, 1],
	BGR: [2, 1, 0],
	BRG: [2, 0, 1],
	GBR: [1, 2, 0],
	GRB: [1, 0, 2],
};

export function subdeviceController() {
	return true;
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	ClearBuffer();
	host.setName(`Asrock ${host.motherboardName()}`);

	if (ARGBMode === true) {
		leds.setControllable(vARGBLedNames, vARGBLedPositions);
		LEDConfig();
		CreateARGBHeaders();
		CreateRGBHeaders();
		CreateIOShieldZone();
		CreatePCBZone();
		CreatePCHZone();
	} else {
		leds.setControllable(vLedNames, vLedPositions);
		ReadConfig(1);

		const LedCounts = ReadConfig(2).slice(5, 13);

		for (let zone = 0; zone < 8; zone++) {
			Zoneconfig[zone].LedCount = LedCounts[zone];

			if (LedCounts[zone] === 0x1e) {
				Zoneconfig[zone].Enabled = false;
			}
		}

		for (let ZoneId = 0; ZoneId < 8; ZoneId++) {
			const config = ReadZone(ZoneId);
			Zoneconfig[ZoneId].Mode = config[0];
			Zoneconfig[ZoneId].Speed = 0xff - config[4];
			Zoneconfig[ZoneId].Color = HexToRGB(config[1], config[2], config[3]);
		}
	}
}

export function render(): void {
	if (modeSwitch === false) {
		if (ARGBMode === true) {
			SendRGB();
		} else {
			const SettingArray = [
				[Zone1Color, Zone1Mode, Zone1Speed],
				[Zone2Color, Zone2Mode, Zone2Speed],
				[Zone3Color, Zone3Mode, Zone3Speed],
				[Zone4Color, Zone4Mode, Zone4Speed],
				[Zone5Color, Zone5Mode, Zone5Speed],
				[Zone6Color, Zone6Mode, Zone6Speed],
				[Zone7Color, Zone7Mode, Zone7Speed],
				[Zone8Color, Zone8Mode, Zone8Speed],
			];

			for (let zone = 0; zone < SettingArray.length; zone++) {
				let dirtyZone = false;
				const SelectedZone = Zoneconfig[zone];

				if (SelectedZone.Color != SettingArray[zone][0]) {
					log(`Setting Zone ${zone} color from ${SelectedZone.Color} to ${SettingArray[zone][0]}`);
					SelectedZone.Color = SettingArray[zone][0];
					dirtyZone = true;
				}

				if (SelectedZone.Mode != ModeDict[SettingArray[zone][1]]) {
					log(`Setting Zone ${zone} mode from ${SelectedZone.Mode} to ${SettingArray[zone][1]}`);
					SelectedZone.Mode = ModeDict[SettingArray[zone][1]];
					dirtyZone = true;
				}

				if (SelectedZone.Speed != SettingArray[zone][2]) {
					log(`Setting Zone ${SelectedZone.Name}'s' speed from ${SelectedZone.Speed} to ${SettingArray[zone][2]}`);
					SelectedZone.Speed = SettingArray[zone][2];
					dirtyZone = true;
				}

				if (SelectedZone.Enabled && dirtyZone) {
					SetZone(SelectedZone);
				}
			}

			hid.pause(3000);
		}
	} else {
		modeSwitch = false;
	}
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		if (modeSwitch === false) {
			if (ARGBMode === true) {
				SendRGB('#000000');
			} else {
				for (let zone = 0; zone < 8; zone++) {
					SetZone(zone, overrideColor);
				}

				hid.pause(3000);
			}
		} else {
			modeSwitch = false;
		}
	} else {
		if (modeSwitch === false) {
			if (ARGBMode === true) {
				SendRGB(shutdownColor);
			} else {
				for (let zone = 0; zone < 8; zone++) {
					SetZone(zone, overrideColor);
				}

				hid.pause(3000);
			}
		} else {
			modeSwitch = false;
		}
	}
}

const ModeDict = {
	'Static': 1,
	'Breathing': 2,
	'Strobe': 3,
	'Spectrum Cycle': 4,
	'Wave': 7,
	'Spring': 8,
	'Stack': 9,
	'Cram': 10,
	'Scan': 11,
	'Neon': 12,
	'Water': 13,
	'Rainbow': 14,
};

function Zone(name?: any, enabled?: any, ledCount?: any, color?: any, mode?: any, index?: any, speed?: any) {
	this.Name = name;
	this.Enabled = enabled;
	this.LedCount = ledCount;
	this.Color = color;
	this.Mode = mode;
	this.index = index;
	this.Speed = speed;
}

const Zoneconfig = [
	new Zone('12v RGB 1', true, 0, '#000000', 1, 0, 0xff),
	new Zone('12v RGB 2', true, 0, '#000000', 1, 1, 0xff),
	new Zone('5v ARGB 1', true, 0, '#000000', 1, 2, 0xff),
	new Zone('5v ARGB 2', true, 0, '#000000', 1, 3, 0xff),
	new Zone('PCH', true, 0, '#000000', 1, 4, 0xff),
	new Zone('IO', true, 0, '#000000', 1, 5, 0xff),
	new Zone('PCB', true, 0, '#000000', 1, 6, 0xff),
	new Zone('Audio', true, 0, '#000000', 1, 7, 0xff),
];

const vLedNames = ['PCH', 'IO cover', 'PCB', 'ARGB Header 1', 'ARGB Header 2'];
const vLedPositions = [
	[2, 0],
	[3, 0],
	[4, 0],
	[0, 0],
	[1, 0],
];

function HexToRGB(r?: any, g?: any, b?: any) {
	return '#' + HexToRGBHelper(r) + HexToRGBHelper(g) + HexToRGBHelper(b);
}

function HexToRGBHelper(hex?: any) {
	const value = hex.toString(16);

	return value.length == 1 ? '0' + value : value;
}

function ReadConfig(ConfigId?: any) {
	let packet = [0x00, 0x14, 0x00, ConfigId];
	hid.write(packet, 65);
	packet = hid.read(packet, 64);

	return packet;
}

function ReadZone(ZoneId?: any) {
	let packet = [0x00, 0x11, 0x00, ZoneId];
	hid.write(packet, 65);
	packet = hid.read(packet, 64);

	return packet.slice(5, 10);
}

function SetZone(zone?: any, overrideColor?: any) {
	let packet: any[] = [];

	if (overrideColor) {
		const colors = hexToRgb(overrideColor);
		packet = [0x00, 0x10, 0x00, zone.index, zone.Mode, colors[0], colors[1], colors[2], 0xff - zone.Speed, 0xff, 0x00];
	} else {
		const colors = hexToRgb(zone.Color);
		packet = [0x00, 0x10, 0x00, zone.index, zone.Mode, colors[0], colors[1], colors[2], 0xff - zone.Speed, 0xff, 0x00];
	}

	hid.write(packet, 65);
	hid.read(packet, 64);
}

function ClearBuffer() {
	while (hid.getLastReadSize() > 0) {
		hid.read([0x00], 64);
	}
}

const vPCHLEDs = [
	'Razer Chroma Logo LED 1',
	'Razer Chroma Logo LED 2',
	'Razer Chroma Logo LED 3',
	'Razer Chroma Logo LED 4',
	'Razer Chroma Logo LED 5',
	'Razer Chroma Logo LED 6',
	'Razer Chroma Logo LED 7',
	'Razer Chroma Logo LED 8',
	'Razer Chroma Logo LED 9',
	'Razer Chroma Logo LED 10',
	'Razer Chroma Logo LED 11',
	'Razer Chroma Logo LED 12',
	'Razer Chroma Logo LED 13',
	'Razer Chroma Logo LED 14',
	'Razer Chroma Logo LED 15',
	'Razer Chroma Logo LED 16',
	'Razer Chroma Logo LED 17',
	'Razer Chroma Logo LED 18',
	'Razer Chroma Logo LED 19',
	'Chroma Logo Strip Right LED 1',
	'Chroma Logo Strip Right LED 2',
	'Chroma Logo Strip Right LED 3',
	'Chroma Logo Strip Right LED 4',
	'Chroma Logo Strip Bottom LED 1',
	'Chroma Logo Strip Bottom LED 2',
	'Chroma Logo Strip Bottom LED 3',
	'Chroma Logo Strip Bottom LED 4',
	'Chroma Logo Strip Bottom LED 5',
	'Chroma Logo Strip Left LED 1',
	'Chroma Logo Strip Left LED 2',
	'Chroma Logo Strip Left LED 3',
	'Chroma Logo Strip Left LED 4',
	'Chroma Logo Strip Left LED 5',
	'Chroma Logo Strip Left LED 6',
	'Chroma Logo Strip Left LED 7',
	'Chroma Logo Strip Left LED 8',
	'Chroma Logo Strip Top Left LED 1',
	'Chroma Logo Strip Top Left LED 2',
	'Chroma Logo Strip Top Left LED 3',
	'Chroma Logo Strip Top Left LED 4',
	'Chroma Logo Strip Top Left LED 5',
	'Chroma Logo Strip Top LED 1',
	'Chroma Logo Strip Top LED 2',
	'Chroma Logo Strip Top LED 3',
	'Chroma Logo Strip Top LED 4',
	'Chroma Logo Strip Top LED 5',
	'Chroma Logo Strip Top LED 6',
];
const vIOShieldLEDs = [
	'IOShield LED 1',
	'IOShield LED 2',
	'IOShield LED 3',
	'IOShield LED 4',
	'IOShield LED 5',
	'IOShield LED 6',
	'IOShield LED 7',
];

const vPCBLEDs = [
	'Underglow LED 1',
	'Underglow LED 2',
	'Underglow LED 3',
	'Underglow LED 4',
	'Underglow LED 5',
	'Underglow LED 6',
	'Underglow LED 7',
	'Underglow LED 8',
	'Underglow LED 9',
	'Underglow LED 10',
	'UnderGlow LED 11',
	'UnderGlow LED 12',
	'UnderGlow LED 13',
	'UnderGlow LED 14',
	'UnderGlow LED 15',
];

const vPCHPositions = [
	[3, 1],
	[3, 2],
	[3, 1],
	[3, 1],
	[4, 1],
	[4, 1],
	[4, 1],
	[3, 1],
	[3, 1],
	[3, 1],
	[2, 0],
	[2, 0],
	[2, 0],
	[2, 0],
	[2, 0],
	[2, 0],
	[2, 0],
	[2, 0],
	[2, 0],
	[4, 0],
	[4, 1],
	[4, 2],
	[3, 2],
	[3, 2],
	[2, 2],
	[2, 2],
	[1, 2],
	[1, 2],
	[1, 1],
	[1, 1],
	[1, 0],
	[1, 0],
	[1, 0],
	[0, 0],
	[0, 0],
	[0, 0],
	[0, 0],
	[1, 0],
	[1, 0],
	[1, 1],
	[1, 1],
	[2, 2],
	[2, 2],
	[2, 2],
	[3, 2],
	[3, 2],
	[3, 2],
];

const vIOShieldPositions = [
	[0, 1],
	[0, 2],
	[1, 2],
	[2, 2],
	[2, 3],
	[2, 4],
	[2, 5],
];

const vPCBPositions = [
	[0, 1],
	[0, 2],
	[0, 3],
	[0, 3],
	[0, 4],
	[0, 5],
	[0, 6],
	[0, 6],
	[0, 7],
	[0, 8],
	[0, 9],
	[0, 9],
	[0, 10],
	[0, 11],
	[0, 11],
];

let modeSwitch = false;

export function onARGBModeChanged() {
	hid.pause(1000);
	modeSwitch = true;
	init();
}

const DeviceMaxLedLimit = 240;

const ChannelArray = [
	['Channel 1', 80],
	['Channel 2', 80],
	['Channel 3', 80],
];

const HeaderArray = ['12v RGB Header 1', '12v RGB Header 2'];

const ConfigurationOverrides = {
	'X570 Taichi Razer Edition': {
		RGBHeader1: 1,
		RGBHeader2: 1,
		ARGBHeader1: 80,
		ARGBHeader2: 80,
		PCH: 30,
		IOShield: 7,
		PCB: 12,
		ARGBHeader3: 0,
	},
};

const deviceZones = {
	RGBHeader1: 0,
	RGBHeader2: 0,
	ARGBHeader1: 0,
	ARGBHeader2: 0,
	PCH: 0,
	IOShield: 0,
	PCB: 0,
	ARGBHeader3: 0,
};

function LEDConfig() {
	const zoneLEDCounts = ReadConfig(2);
	log(zoneLEDCounts);

	hid.write([0x00, 0x14, 0x00, 0x01], 65);

	const returnPacket = hid.read([0x00], 65);
	const comparisonValue = returnPacket[5];

	if (host.motherboardName() in ConfigurationOverrides) {
		log(`Using magic of Tables for this mobo. MSI would be proud.`);

		const moboName = host.motherboardName();

		deviceZones[0] = ConfigurationOverrides[moboName]['RGBHeader1'];
		deviceZones[1] = ConfigurationOverrides[moboName]['RGBHeader2'];
		deviceZones[2] = ConfigurationOverrides[moboName]['ARGBHeader1'];
		deviceZones[3] = ConfigurationOverrides[moboName]['ARGBHeader2'];
		deviceZones[4] = ConfigurationOverrides[moboName]['PCH'];
		deviceZones[5] = ConfigurationOverrides[moboName]['IOShield'];
		deviceZones[6] = ConfigurationOverrides[moboName]['PCB'];
		deviceZones[7] = ConfigurationOverrides[moboName]['ARGBHeader3'];

		return;
	}

	for (let zone = 0; zone < 8; zone++) {
		const disabledZone = isZoneDisabled(comparisonValue, zone);

		if (!disabledZone) {
			if (zoneLEDCounts[5 + zone] !== 30) {
				deviceZones[zone] = zoneLEDCounts[5 + zone];
			}
		}
	}
}

function isZoneDisabled(value?: any, bitIndex?: any) {
	return !((value >> bitIndex) & 1);
}

function SetupChannels(deviceChannels?: any) {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < leds.channelNames().length; i++) {
		leds.removeChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}

	for (let i = 0; i < deviceChannels; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

let RGBHeaders = 0;
let ARGBHeaders = 0;

function CreateARGBHeaders() {
	ARGBHeaders = 0;

	if (deviceZones[2] > 1) {
		ARGBHeaders++;
	}

	if (deviceZones[3] > 1) {
		ARGBHeaders++;
	}

	if (deviceZones[7] > 30) {
		ARGBHeaders++;
	}

	log('Device has ' + ARGBHeaders + ' ARGB headers.');
	SetupChannels(ARGBHeaders);
}

function CreateRGBHeaders() {
	RGBHeaders = 0;

	for (let header = 0; header < 2; header++) {
		subdevices.remove(HeaderArray[header]);
	}

	if (deviceZones[0] === 1) {
		subdevices.create(HeaderArray[0]);

		subdevices.setName(HeaderArray[0], `${'Asrock RGB Controller'} - ${HeaderArray[0]}`);

		subdevices.setSize(HeaderArray[0], 3, 3);
		RGBHeaders = 1;
	}

	if (deviceZones[1] === 1) {
		subdevices.create(HeaderArray[1]);

		subdevices.setName(HeaderArray[1], `${'Asrock RGB Controller'} - ${HeaderArray[1]}`);

		subdevices.setSize(HeaderArray[1], 3, 3);
		RGBHeaders = 2;
	}
}

function CreatePCHZone() {
	const PCHLEDs = vPCHLEDs.slice(0, deviceZones[4]);
	const PCHPositions = vPCHPositions.slice(0, deviceZones[4]);
	log('PCH Length New Scheme:' + PCHLEDs.length);

	if (deviceZones[4] > 0) {
		subdevices.create('PCH');

		subdevices.setName('PCH', `${'Asrock RGB Controller'} - ${'PCH'}`);

		subdevices.setSize('PCH', 5, 5);

		subdevices.setLeds('PCH', PCHLEDs, PCHPositions);
	}
}

function CreateIOShieldZone() {
	const IOShieldLEDs = vIOShieldLEDs.slice(0, deviceZones[5]);
	const IOShieldPositions = vIOShieldPositions.slice(0, deviceZones[5]);
	log('IOShield Length New Scheme:' + IOShieldLEDs.length);

	if (deviceZones[5] > 0) {
		subdevices.create('IO Shield');

		subdevices.setName('IO Shield', `${'Asrock RGB Controller'} - ${'IO Shield'}`);

		subdevices.setSize('IO Shield', 6, 6);

		subdevices.setLeds('IO Shield', IOShieldLEDs, IOShieldPositions);
	}
}

function CreatePCBZone() {
	const PCBLEDs = vPCBLEDs.slice(0, deviceZones[6]);
	const PCBPositions = vPCBPositions.slice(0, deviceZones[6]);
	log('PCB Length New Scheme:' + PCBLEDs.length);

	if (deviceZones[6] > 0) {
		subdevices.create('PCB');

		subdevices.setName('PCB', `${'Asrock RGB Controller'} - ${'PCB'}`);

		subdevices.setSize('PCB', 2, 13);

		subdevices.setLeds('PCB', PCBLEDs, PCBPositions);
	}
}

function grabRGBHeaderData(overrideColor?: any) {
	const RGBHeaderData: any[] = [];

	for (let iIdx = 0; iIdx < RGBHeaders; iIdx++) {
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color(HeaderArray[iIdx], 1, 1);
		}
		const iLedIdx = iIdx * 3;
		RGBHeaderData[iLedIdx] = col[RGBConfigs[Headerconfig][0]];
		RGBHeaderData[iLedIdx + 1] = col[RGBConfigs[Headerconfig][1]];
		RGBHeaderData[iLedIdx + 2] = col[RGBConfigs[Headerconfig][2]];
	}

	return RGBHeaderData;
}

function grabMoboData(overrideColor?: any) {
	const MoboRGBData: any[] = [];

	const PCHData: any[] = [];
	const IOShieldData: any[] = [];
	const PCBData: any[] = [];

	for (let iIdx = 0; iIdx < deviceZones[4]; iIdx++) {
		const iPxX = vPCHPositions[iIdx][0];
		const iPxY = vPCHPositions[iIdx][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color('PCH', iPxX, iPxY);
		}
		const iLedIdx = iIdx * 3;
		PCHData[iLedIdx] = col[RGBConfigs[Mainboardconfig][0]];
		PCHData[iLedIdx + 1] = col[RGBConfigs[Mainboardconfig][1]];
		PCHData[iLedIdx + 2] = col[RGBConfigs[Mainboardconfig][2]];
	}

	for (let iIdx = 0; iIdx < deviceZones[5]; iIdx++) {
		const iPxX = vIOShieldPositions[iIdx][0];
		const iPxY = vIOShieldPositions[iIdx][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color('IO Shield', iPxX, iPxY);
		}
		const iLedIdx = iIdx * 3;
		IOShieldData[iLedIdx] = col[RGBConfigs[Mainboardconfig][0]];
		IOShieldData[iLedIdx + 1] = col[RGBConfigs[Mainboardconfig][1]];
		IOShieldData[iLedIdx + 2] = col[RGBConfigs[Mainboardconfig][2]];
	}

	for (let iIdx = 0; iIdx < deviceZones[6]; iIdx++) {
		const iPxX = vPCBPositions[iIdx][0];
		const iPxY = vPCBPositions[iIdx][1];
		let col;

		if (overrideColor) {
			col = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color('PCB', iPxX, iPxY);
		}
		const iLedIdx = iIdx * 3;
		PCBData[iLedIdx] = col[RGBConfigs[Mainboardconfig][0]];
		PCBData[iLedIdx + 1] = col[RGBConfigs[Mainboardconfig][1]];
		PCBData[iLedIdx + 2] = col[RGBConfigs[Mainboardconfig][2]];
	}

	MoboRGBData.push(...PCHData);
	MoboRGBData.push(...IOShieldData);
	MoboRGBData.push(...PCBData);

	return MoboRGBData;
}

function grabRGBData(Channel?: any, overrideColor?: any) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).LedCount();
	const componentChannel = leds.channel(ChannelArray[Channel][0]);
	let RGBData: any[] = [];

	if (overrideColor) {
		RGBData = leds.colorArray(overrideColor, ChannelLedCount, 'Inline', RGBconfig);
	} else if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline', RGBconfig);
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 80;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline', RGBconfig);
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline', RGBconfig);
	}

	return RGBData.concat(new Array(240 - RGBData.length).fill(0));
}

function concatRGBData(overrideColor?: any) {
	const RGBData: any[] = [];
	const MoboRGBData = grabMoboData(overrideColor);
	const RGBHeaderData = grabRGBHeaderData(overrideColor);
	const Header1RGBData = grabRGBData(0, overrideColor);

	RGBData.push(...RGBHeaderData);
	RGBData.push(...Header1RGBData);

	if (ARGBHeaders > 1) {
		const Header2RGBData = grabRGBData(1, overrideColor);
		RGBData.push(...Header2RGBData);
	} else {
		const Header2RGBData = new Array(240);
		RGBData.push(...Header2RGBData);
	}

	RGBData.push(...MoboRGBData);

	if (ARGBHeaders > 2) {
		const header3RGBData = grabRGBData(2, overrideColor);
		RGBData.push(...header3RGBData);
	}

	return RGBData;
}

function SendRGB(overrideColor?: any) {
	const RGBData = concatRGBData(overrideColor);

	const initpacket = [0x00, 0x10, 0x00, 0xff, 0xe3, 0x00, 0x00, 0x2f, 0x01];
	initpacket.push(...RGBData.splice(0, 54));
	hid.write(initpacket, 65);

	for (let packetsSent = 0; packetsSent < 15; packetsSent++) {
		const packet = [0x00, 0x10, 0x00, 0xff, 0xe4];
		packet.push(...RGBData.splice(0, 57));
		hid.write(packet, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === -1 || endpoint.interface === 0;
}
