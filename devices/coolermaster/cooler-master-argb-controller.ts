import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'coolermaster/cooler-master-argb-controller',
	name: 'Cooler Master ARGB Controller',
	vendor: 'coolermaster',
	kind: 'cooler',
	usb: [{ vid: 0x2516, pid: 0x1011 }],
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
			property: 'motherboardPass',
			group: '',
			label: 'Enable MotherBoard Passthrough',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'RGBHeaderToggle',
			group: '',
			label: 'Enable RGBHeader',
			type: 'boolean',
			default: 'True',
		},
		{
			property: 'RGBconfig',
			group: 'lighting',
			label: 'RGB Header Config',
			type: 'combobox',
			values: ['RGB', 'RBG', 'BGR', 'BRG', 'GBR', 'GRB'],
			default: 'GRB',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let motherboardPass: any;
declare let RGBHeaderToggle: any;
declare let RGBconfig: any;

const ParentDeviceName = 'Cooler Master ARGB Controller';
export function subdeviceController() {
	return true;
}
const DeviceMaxLedLimit = 196;

const ChannelArray = [
	['Channel 1', 48],
	['Channel 2', 48],
	['Channel 3', 48],
	['Channel 4', 48],
];

function SetupChannels() {
	leds.setLimit(DeviceMaxLedLimit);

	for (let i = 0; i < ChannelArray.length; i++) {
		leds.addChannel(ChannelArray[i][0], ChannelArray[i][1]);
	}
}

export function init(): void {
	SetupChannels();
	setRGBHeader(RGBHeaderToggle);
	setmotherboardPass(motherboardPass);
}

export function render(): void {
	if (!motherboardPass) {
		for (let channel = 0; channel < 4; channel++) {
			SendChannel(channel);
			hid.pause(1);
		}

		sendRGBHeader(RGBHeaderToggle);
	}
}

export function shutdown() {
	if (!motherboardPass) {
		for (let channel = 0; channel < 4; channel++) {
			SendChannel(channel, true);
			hid.pause(1);
		}

		sendRGBHeader(RGBHeaderToggle, true);
	}
}

export function onmotherboardPassChanged() {
	setmotherboardPass(motherboardPass);
}

export function onRGBHeaderToggleChanged() {
	setRGBHeader(RGBHeaderToggle);
}

const RGBConfigs = {
	RGB: [0, 1, 2],
	RBG: [0, 2, 1],
	BGR: [2, 1, 0],
	BRG: [2, 0, 1],
	GBR: [1, 2, 0],
	GRB: [1, 0, 2],
};

function setmotherboardPass(motherboardPass?: any) {
	if (motherboardPass) {
		hid.write([0x00, 0x80, 0x17, 0x02], 65);
		hid.write([0x00, 0x80, 0x01, 0x02], 65);
		hid.write([0x00, 0x80, 0x01, 0x02], 65);
		hid.write([0x00, 0x80, 0x01, 0x02], 65);
		hid.write([0x00, 0x80, 0x01, 0x02], 65);
		hid.write([0x00, 0x80, 0x01, 0x04, 0x01], 65);
	} else {
		hid.write([0x00, 0x080, 0x01, 0x01], 65);
	}
}

function SendChannel(Channel?: any, shutdown = false) {
	let ChannelLedCount = leds.channel(ChannelArray[Channel][0]).ledCount;
	const componentChannel = leds.channel(ChannelArray[Channel][0]);

	let RGBData: any[] = [];

	if (LightingMode === 'Forced') {
		RGBData = leds.colorArray(forcedColor, ChannelLedCount, 'Inline');
	} else if (componentChannel.shouldPulseColors()) {
		ChannelLedCount = 48;

		const pulseColor = leds.channelPulseColor(ChannelArray[Channel][0]);
		RGBData = leds.colorArray(pulseColor, ChannelLedCount, 'Inline');
	} else if (shutdown) {
		RGBData = leds.colorArray(shutdownColor, ChannelLedCount, 'Inline');
	} else {
		RGBData = leds.channel(ChannelArray[Channel][0]).getColors('Inline');
	}

	hid.write([0x00, 0x00, 0x10, 0x02, Channel, 0x30].concat(RGBData.splice(0, 59)), 65);

	hid.write([0x00, 0x01].concat(RGBData.splice(0, 63)), 65);

	hid.write([0x00, 0x82].concat(RGBData.splice(0, 62)), 65);
}

function sendRGBHeader(RGBHeaderToggle = false, shutdown = false) {
	hid.write([0x00, 0x080, 0x01, 0x03], 65);

	if (RGBHeaderToggle) {
		const iPxX = RGB_Header.positioning[0][0];
		const iPxY = RGB_Header.positioning[0][1];
		let Color;

		if (shutdown) {
			Color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			Color = hexToRgb(forcedColor);
		} else {
			Color = subdevices.color('RGBHeader', iPxX, iPxY);
		}

		hid.write(
			[
				0x00,
				0x80,
				0x04,
				0x05,
				0x10,
				0x02,
				0xff,
				Color[RGBConfigs[RGBconfig][0]],
				Color[RGBConfigs[RGBconfig][1]],
				Color[RGBConfigs[RGBconfig][2]],
			],
			65,
		);
	}
}

function setRGBHeader(RGBHeaderToggle = false) {
	if (!RGBHeaderToggle) {
		subdevices.remove('RGBHeader');
	} else {
		subdevices.create('RGBHeader');

		subdevices.setName('RGBHeader', `${ParentDeviceName} - ${RGB_Header.displayName}`);
		subdevices.setImage('RGBHeader', RGB_Header.image);
		subdevices.setSize('RGBHeader', RGB_Header.width, RGB_Header.height);
		subdevices.setLeds('RGBHeader', RGB_Header.LedNames, RGB_Header.positioning);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}

const RGB_Header = {
	mapping: [0],
	positioning: [[1, 1]],
	LedNames: ['Led 1'],
	displayName: '12v RGB Header',
	ledCount: 1,
	width: 3,
	height: 3,
	image: '',
};
