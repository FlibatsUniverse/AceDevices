import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'asus/asus-gladius-iii-aimpoint',
	name: 'ASUS ROG Gladius III Aimpoint',
	vendor: 'asus',
	kind: 'mouse',
	usb: [
		{ vid: 0x0b05, pid: 0x1a72 },
		{ vid: 0x0b05, pid: 0x1a70 },
	],
	grid: [3, 3],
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
			property: 'SettingControl',
			group: 'mouse',
			label: 'Enable Setting Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'angleSnapping',
			group: 'mouse',
			label: 'Angle snapping',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'mousePolling',
			group: 'mouse',
			label: 'Polling Rate',
			type: 'combobox',
			values: ['125Hz', '250Hz', '500Hz', '1000Hz'],
			default: '500Hz',
		},
		{
			property: 'sleepTimeout',
			group: 'mouse',
			label: 'Sleep Mode Timeout (Minutes)',
			type: 'combobox',
			values: ['1', '2', '3', '5', '10', 'Never'],
			default: '5',
		},
		{
			property: 'lowPowerPercentage',
			group: 'mouse',
			label: 'Low Battery Warning Percentage',
			type: 'combobox',
			values: ['Never', '10%', '15%', '20%', '25%', '30%'],
			default: '20%',
		},
		{
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI 1',
			step: '100',
			type: 'number',
			min: '100',
			max: '36000',
			default: '800',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '100',
			type: 'number',
			min: '100',
			max: '36000',
			default: '1200',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '100',
			type: 'number',
			min: '100',
			max: '36000',
			default: '1500',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '100',
			type: 'number',
			min: '100',
			max: '36000',
			default: '2000',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let SettingControl: any;
declare let angleSnapping: any;
declare let mousePolling: any;
declare let sleepTimeout: any;
declare let lowPowerPercentage: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;

const pollingDict = {
	'125Hz': 0,
	'250Hz': 1,
	'500Hz': 2,
	'1000Hz': 3,
};

const sleepModeDict = {
	1: 0x00,
	2: 0x01,
	3: 0x02,
	5: 0x03,
	10: 0x04,
	Never: 0xff,
};

const lowPowerPercentageDict = {
	'Never': 0x00,
	'10%': 0x0a,
	'15%': 0x0f,
	'20%': 0x14,
	'25%': 0x19,
	'30%': 0x1e,
};

const vKeyNames = ['Logo'];

const vKeyPositions = [[1, 0]];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	sendMouseSettings();
	sendLightingSettings();
	directLightingMode();
	host.addFeature('battery');
	fetchBatteryLevel();
}

export function render(): void {
	getDeviceBatteryStatus();
	sendColors();
}

export function shutdown() {
	sendColors(true);
}

export function ondpi1Changed() {
	sendMouseSettings();
}

export function ondpi2Changed() {
	sendMouseSettings();
}

export function ondpi3Changed() {
	sendMouseSettings();
}

export function ondpi4Changed() {
	sendMouseSettings();
}

export function onmousePollingChanged() {
	sendMouseSettings();
}

export function onangleSnappingChanged() {
	sendMouseSettings();
}

export function onSettingControlChanged() {
	sendMouseSettings();
	sendLightingSettings();
}

const PollModeInternal = 15000;
let savedPollTimer = Date.now();

function getDeviceBatteryStatus() {
	if (Date.now() - savedPollTimer < PollModeInternal) {
		return;
	}

	savedPollTimer = Date.now();

	fetchBatteryLevel();
}

function fetchBatteryLevel() {
	hid.clearReadBuffer();
	hid.write([0x00, 0x12, 0x07], 65);

	const returnPacket = hid.read([0x00, 0x12, 0x07], 65);

	log(returnPacket);

	const batteryState = returnPacket[4];
	const batteryLevel = returnPacket[5];

	battery.setBatteryLevel(batteryLevel);
	battery.setBatteryState(batteryState + 1);
}

function directLightingMode() {
	let packet = [0x00, 0x51, 0x28, 0x03, 0x00, 0x02, 0x64, 0x02];
	hid.write(packet, 65);
	packet = [0x00, 0x51, 0x29, 0xff];
}

function sendColors(shutdown = false) {
	const RGBData: any[] = [];

	for (let iIdx = 0; iIdx < vKeyPositions.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		let color;

		if (shutdown) {
			color = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}
		const iLedIdx = iIdx * 3;
		RGBData[iLedIdx] = color[0];
		RGBData[iLedIdx + 1] = color[1];
		RGBData[iLedIdx + 2] = color[2];
	}

	const packet = [0x00, 0x51, 0x29, 0xff, 0x00, 0x00];
	packet.push(...RGBData);
	hid.write(packet, 65);
}

function sendMouseSettings() {
	if (SettingControl) {
		hid.write([0x00, 0x51, 0x31, 0x06, 0x00, angleSnapping ? 0x01 : 0x00], 65);
		hid.write([0x00, 0x51, 0x31, 0x04, 0x00, pollingDict[mousePolling]], 65);
		hid.write([0x00, 0x51, 0x31, 0x00, 0x00, dpi1 / 100 + 1], 65);
		hid.write([0x00, 0x51, 0x31, 0x01, 0x00, dpi2 / 100 + 1], 65);
		hid.write([0x00, 0x51, 0x31, 0x02, 0x00, dpi3 / 100 + 1], 65);
		hid.write([0x00, 0x51, 0x31, 0x03, 0x00, dpi4 / 100 + 1], 65);
		hid.write([0x00, 0x50, 0x03, 0x03], 65);
	}
}

function sendLightingSettings() {
	if (SettingControl) {
		const lightingSettingsPacket = [
			0x00,
			0x51,
			0x37,
			0x00,
			0x00,
			sleepModeDict[sleepTimeout],
			0x00,
			lowPowerPercentageDict[lowPowerPercentage],
		];
		hid.write(lightingSettingsPacket, 65);

		const applyPacket = [0x00, 0x50, 0x03];
		hid.write(applyPacket, 65);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
