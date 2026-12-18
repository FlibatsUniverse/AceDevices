import { decimalToHex, littleEndian } from '../../lib/binary';
import { ModernCorsairProtocol } from '../../lib/corsair-modern';

export const manifest: Manifest = {
	id: 'corsair/corsair-dark-core-rgb-pro-se-wired-mode',
	name: 'Corsair Dark Core RGB Pro SE Wired Mode',
	vendor: 'corsair',
	kind: 'mouse',
	usb: [{ vid: 0x1b1c, pid: 0x1b7e }],
	grid: [7, 7],
	conflicts: [],
	controls: [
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
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '18000',
			default: '800',
		},
		{
			property: 'AngleSnap',
			group: 'mouse',
			label: 'Angle Snapping',
			type: 'boolean',
			default: '0',
		},
		{
			property: 'SleepMode',
			label: 'Sleep Mode',
			type: 'boolean',
			default: '1',
		},
		{
			property: 'SleepModeTime',
			label: 'Sleep After x Minutes',
			type: 'combobox',
			values: [5, 10, 15, 30, 60],
			default: 10,
		},
	],
};

declare let LightingMode: any;
declare let forcedColor: any;
declare let SettingControl: any;
declare let dpi1: any;
declare let AngleSnap: any;
declare let SleepMode: any;
declare let SleepModeTime: any;

const options = {
	developmentFirmwareVersion: '5.0.41',
	LedChannelSpacing: 12,
};

class LedKey {
	[key: string]: any;
	static [key: string]: any;
	constructor(Name?: any, Index?: any, Position?: any, ScanCode?: any) {
		this.Name = Name;
		this.Index = Index;
		this.Position = Position;
	}
}

const Leds = [
	new LedKey('Scroll Wheel', 0, [3, 0]),
	new LedKey('Side Led 1', 1, [0, 1]),
	new LedKey('Side Led 2', 2, [0, 2]),
	new LedKey('Side Led 3', 3, [0, 3]),
	new LedKey('Side Led 4', 4, [0, 4]),
	new LedKey('Side Led 5', 5, [0, 5]),
	new LedKey('Logo', 6, [3, 5]),
	new LedKey('Right Side Led', 7, [5, 5]),
	new LedKey('Dpi Indicator 1', 8, [2, 0]),
	new LedKey('Dpi Indicator 2', 9, [1, 0]),
	new LedKey('Dpi Indicator 3', 10, [0, 0]),
	new LedKey('Battery Indicator', 11, [3, 1]),
];

const KeyMapping = {
	1: 'Left Click',
	2: 'Right Click',
	3: 'Middle Click',
	4: 'Forward',
	5: 'Back',
	6: 'Dpi Stage Up',
	7: 'Dpi Stage Down',
	8: 'Profile Switch',
	9: 'Scroll Up',
	10: 'Scroll Down',
};

export function ledNames() {
	const LedNames: any[] = [];
	Leds.forEach((led) => {
		LedNames.push(led.Name);
	});

	return LedNames;
}

export function ledPositions() {
	const LedPositions: any[] = [];
	Leds.forEach((led) => {
		LedPositions.push(led.Position);
	});

	return LedPositions;
}

export function match(endpoint: HidEndpoint) {
	return (
		(endpoint.interface === 1 && endpoint.usage === 0x001 && endpoint.usage_page === 0xff42) ||
		(endpoint.interface === 2 && endpoint.usage === 0x002 && endpoint.usage_page === 0xff42)
	);
}

function InitializeDevice() {
	hid.setEndpoint(0x01, 0x01, 0xff42);

	Corsair.FindBufferLength();
	Corsair.SetMode('Software');
	Corsair.OpenHandle('Lighting', Corsair.Endpoints.Lighting);

	FetchMouseSettings();
	PollDeviceBattery();

	VerifyMouseSettings();

	Corsair.SetHWBrightness(1000);

	Corsair.KeyCount = 8;

	Corsair.SetKeyStates(true);

	Corsair.SetSingleKey(0x04, false);
	Corsair.SetSingleKey(0x05, false);
	Corsair.SetSingleKey(0x04, true);
}

export function init(): void {
	host.addFeature('Battery');

	InitializeDevice();
}

function PollDeviceState() {
	const PollInterval = 52000;

	if (Date.now() - (PollDeviceState as any).lastPollTime < PollInterval) {
		return;
	}

	if (Corsair.PingDevice()) {
		log(`Device Ping Successful!`);
	} else {
		log(`Device Ping Failed!`);
	}

	(PollDeviceState as any).lastPollTime = Date.now();
}

function PollDeviceBattery() {
	const PollInterval = 5000;

	if (Date.now() - (PollDeviceBattery as any).lastPollTime < PollInterval) {
		return;
	}

	const [BatteryLevel, ChargeState] = Corsair.FetchBatteryStatus();
	log(`Battery Level is [${BatteryLevel / 10}%]`);
	log(`Battery Status is [${Corsair.ChargingStates[ChargeState]}]`);

	battery.setBatteryLevel(BatteryLevel / 10);
	battery.setBatteryState(ChargeState);

	(PollDeviceBattery as any).lastPollTime = Date.now();
}

function PollDeviceMode() {
	const PollInterval = 5000;

	if (Date.now() - (PollDeviceMode as any).lastPollTime < PollInterval) {
		return;
	}

	const CurrentDeviceMode = Corsair.FetchProperty('Mode');
	log(`Current Device Mode: [${Corsair.Modes[CurrentDeviceMode]}]`);

	if (CurrentDeviceMode !== Corsair.Modes.Software) {
		log('Found device in Hardware Mode! Attempting to Reinitialize.');
		InitializeDevice();
	}

	(PollDeviceMode as any).lastPollTime = Date.now();
}

export function render(): void {
	do {
		hid.read([0x00], 65, 3);
	} while (hid.getLastReadSize() > 0);

	SendLighting();

	PollDeviceState();
	PollDeviceMode();
	PollDeviceBattery();
}

export function shutdown() {
	Corsair.SetMode('Hardware');
}

function ReadKeyInputs() {
	hid.setEndpoint(0x02, 0x02, 0xff42);

	do {
		const data = hid.read([0x00], Corsair.GetBufferSize(), 2);

		if (data[2]) {
			ProcessInput(data);
		}
	} while (hid.getLastReadSize() > 0);

	hid.setEndpoint(0x01, 0x01, 0xff42);
}

function ProcessInput(InputData?: any) {
	if (InputData[2] === 2) {
		const PressedKeys = littleEndian(InputData.slice(3, 35));
		const KeyPressDiff = PressedKeys - (ReadKeyInputs as any).lastKeyState;
		const wasPressed = KeyPressDiff > 0;

		const binaryString = KeyPressDiff.toString(2);
		const ChangedKeyID = Math.abs(binaryString.length - binaryString.indexOf('1'));

		if (KeyMapping.hasOwnProperty(ChangedKeyID)) {
			log(
				`Pressed Keys Changed! [${KeyMapping[ChangedKeyID]}, ${decimalToHex(ChangedKeyID, 2)}], [${wasPressed ? 'Pressed' : 'Released'}]`,
			);
		}

		(ReadKeyInputs as any).lastKeyState = PressedKeys;
	}
}

function FetchMouseSettings() {
	log(`Poll Rate is [${Corsair.PollingRates[Corsair.FetchProperty('Polling Rate')]}]`);
	log(`Max Poll Rate is [${Corsair.PollingRates[Corsair.FetchProperty('Max Polling Rate')]}]`);
	log(`Angle Snap is [${Corsair.FetchProperty('Angle Snapping') ? 'Enabled' : 'Disabled'}]`);
	log(`Vid is [${decimalToHex(Corsair.FetchProperty('Vendor Id'), 4)}]`);
	log(`Pid is [${decimalToHex(Corsair.FetchProperty('Product Id'), 4)}]`);

	log(`DPI X is [${Corsair.FetchProperty('DPI X')}]`);
	log(`DPI Y is [${Corsair.FetchProperty('DPI Y')}]`);

	log(`Brightness is [${Corsair.FetchProperty('HW Brightness') / 10}%]`);

	log(`DPI Profile is [${Corsair.FetchProperty('DPI Profile')}]`);

	log(`Idle Mode is [${Corsair.FetchProperty('Idle Mode') ? 'Enabled' : 'Disabled'}]`);
	log(`Idle Timeout is [${Corsair.FetchProperty('Idle Mode Timeout') / 60 / 1000} Minutes]`);

	Corsair.FetchFirmware();
}

export function onSettingControlChanged() {
	VerifyMouseSettings();
}

export function ondpi1Changed() {
	if (!SettingControl) {
		return;
	}

	Corsair.SetDPI(dpi1);
}

export function onSleepModeChanged() {
	if (!SettingControl) {
		return;
	}

	Corsair.CheckAndSetProperty('Idle Mode', SleepMode);
}

export function onSleepModeTimeChanged() {
	if (!SettingControl) {
		return;
	}

	Corsair.CheckAndSetProperty('Idle Mode Timeout', parseInt(SleepModeTime) * 60 * 1000);
	log(`Sleep Timeout is now ${Corsair.FetchProperty(Corsair.Properties.idleModeTimeout) / 60 / 1000} Minutes`);
}

export function onAngleSnapChanged() {
	if (!SettingControl) {
		return;
	}

	Corsair.CheckAndSetProperty('Angle Snapping', AngleSnap);
}

function VerifyMouseSettings() {
	if (!SettingControl) {
		return;
	}

	Corsair.SetAngleSnapping(AngleSnap);

	Corsair.SetDPI(dpi1);

	Corsair.CheckAndSetProperty('Idle Mode', SleepMode);
	Corsair.CheckAndSetProperty('Idle Mode Timeout', parseInt(SleepModeTime) * 60 * 1000);
}

function SendLighting() {
	const packet: any[] = [];

	const LedChannelSpacing = Corsair.config.LedChannelSpacing;

	for (let iLedIdx = 0; iLedIdx < Leds.length; iLedIdx++) {
		const Led = Leds[iLedIdx];
		let col;

		if (LightingMode === 'Forced') {
			col = leds.colorArray(forcedColor, 1, 'Inline');
		} else {
			col = leds.color(...Led.Position);
		}

		packet[Led.Index] = col[0];
		packet[Led.Index + LedChannelSpacing] = col[1];
		packet[Led.Index + LedChannelSpacing * 2] = col[2];
	}

	Corsair.SendRGBData(packet);
}
const Corsair = new ModernCorsairProtocol(options);
