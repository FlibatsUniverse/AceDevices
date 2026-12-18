import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'logitech/logitech-g935-headset',
	name: 'Logitech G935 Lightsync Headset',
	vendor: 'logitech',
	kind: 'headset',
	usb: [{ vid: 0x046d, pid: 0x0a87 }],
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
			property: 'sideTone',
			group: '',
			label: 'Sidetone',
			step: '1',
			type: 'number',
			min: '0',
			max: '100',
			default: '0',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let sideTone: any;
let RGBFeatureID;
let GKeyID;
let ADCMeasurementID;
let SidetoneID;
let EqualizerID;

let savedPollTimer = Date.now();
const PollModeInternal = 15000;

const WIRED = 0xff;

const ShortMessage = 0x10;
const LongMessage = 0x11;
const ConnectionMode = WIRED;

const vLedNames = ['Logo', 'Light Strip'];
const vLedPositions = [
	[0, 2],
	[0, 1],
];

const LogitechBatteryVoltageDict = {
	4057: 100,
	4027: 99,
	4012: 98,
	4001: 97,
	3990: 96,
	3978: 95,
	3967: 94,
	3958: 93,
	3948: 92,
	3940: 91,
	3933: 90,
	3925: 89,
	3918: 88,
	3907: 87,
	3895: 86,
	3883: 85,
	3868: 84,
	3858: 83,
	3852: 82,
	3841: 81,
	3837: 80,
	3828: 79,
	3821: 78,
	3827: 77,
	3814: 76,
	3801: 75,
	3796: 74,
	3789: 73,
	3782: 72,
	3776: 71,
	3767: 70,
	3762: 69,
	3754: 68,
	3746: 67,
	3739: 66,
	3732: 65,
	3726: 64,
	3719: 63,
	3716: 62,
	3709: 61,
	3703: 60,
	3697: 59,
	3693: 58,
	3687: 57,
	3683: 56,
	3679: 55,
	3673: 54,
	3671: 53,
	3666: 52,
	3661: 51,
	3658: 50,
	3655: 49,
	3653: 48,
	3650: 47,
	3646: 46,
	3642: 45,
	3638: 44,
	3637: 43,
	3634: 42,
	3632: 41,
	3629: 40,
	3628: 39,
	3625: 38,
	3624: 37,
	3621: 36,
	3619: 35,
	3617: 34,
	3616: 33,
	3612: 32,
	3610: 31,
	3609: 30,
	3605: 29,
	3603: 28,
	3600: 27,
	3597: 26,
	3695: 25,
	3593: 24,
	3590: 23,
	3586: 22,
	3582: 21,
	3578: 20,
	3573: 19,
	3567: 18,
	3564: 17,
	3559: 16,
	3554: 15,
	3585: 13,
	3576: 11,
	3571: 10,
	3565: 8,
	3560: 7,
	3552: 6,
	3537: 5,
	3509: 4,
	3463: 3,
	3402: 2,
	3320: 1,
	3300: 0,
};

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	host.addFeature('battery');
	GrabIds();
	battery.setBatteryLevel(GetBatteryCharge());
	SetDirectMode();

	sidetoneSetup();
	setSideTone();
}

export function render(): void {
	PollBattery();
	sendZone(0);
	sendZone(1);
	DetectInputs();
}

export function shutdown() {
	sendZone(0, true);
	sendZone(1, true);
}

export function onsideToneChanged() {
	setSideTone();
}

function SetDirectMode() {
	const packet = [LongMessage, ConnectionMode, RGBFeatureID, 0x80, 0x01, 0x01];
	hid.write(packet, 20);
}

function setSideTone() {
	const packet = [LongMessage, ConnectionMode, SidetoneID, 0x10, sideTone];
	hid.write(packet, 20);
}

function sidetoneSetup() {
	let packet = [LongMessage, ConnectionMode, SidetoneID, 0x00];
	hid.write(packet, 20);

	const returnpacket = hid.read(packet, 20);
	const returnedsidetonelevel = returnpacket[4];
	log('Initial Sidetone Level: ' + returnedsidetonelevel);

	packet = [LongMessage, ConnectionMode, SidetoneID, 0x01];
	hid.write(packet, 20);
}

function DetectInputs() {
	do {
		let packet: any[] = [];
		packet = hid.read([0x00], 9, 2);
		ProcessInputs(packet);
	} while (hid.getLastReadSize() > 0);
}

function ProcessInputs(packet?: any) {
	if (packet[0] == LongMessage && packet[1] == ConnectionMode && packet[2] == GKeyID) {
		if (packet[4] == 0x01) {
			log('G1 Pressed');

			return 'G1';
		}

		if (packet[4] == 0x02) {
			log('G2 Pressed');

			return 'G2';
		}

		if (packet[4] == 0x04) {
			log('G3 Pressed');

			return 'G3';
		}

		if (packet[4] == 0x08) {
			log('G4 Pressed');

			return 'G4';
		}

		if (packet[4] == 0x10) {
			log('G5 Pressed');

			return 'G5';
		}
	}

	if (
		packet[0] == LongMessage &&
		packet[1] == ConnectionMode &&
		packet[2] == ADCMeasurementID &&
		packet[3] == 0x00 &&
		packet[4] == 0x0f &&
		packet[6] == 0x01
	) {
		log('Waking From Sleep');
		hid.pause(5000);
		init();
	}
}

function PollBattery() {
	if (Date.now() - savedPollTimer < PollModeInternal) {
		return;
	}

	savedPollTimer = Date.now();

	const bc = GetBatteryCharge();
	battery.setBatteryLevel(bc);
}

function GetBatteryCharge() {
	if (ADCMeasurementID != 0) {
		const [voltage, state] = LogitechGetBatteryVoltage();

		if (state === 1) {
			battery.setBatteryState(1);
		} else if (state === 3) {
			battery.setBatteryState(2);
		}

		return GetApproximateBatteryPercentage(voltage);
	}
}

function LogitechGetBatteryVoltage() {
	const data = [ADCMeasurementID, 0x00, 0x00];
	const BatteryArray = Logitech_Long_Set(ConnectionMode, data);
	const BatteryVoltage = (BatteryArray[0] << 8) + BatteryArray[1];
	const BatteryStatus = BatteryArray[2];
	log(BatteryArray);

	log('Battery Voltage: ' + BatteryVoltage);
	log('Battery Status: ' + StatusDict[BatteryStatus]);

	return [BatteryVoltage, BatteryStatus];
}

const StatusDict = {
	1: 'Discharging',
	3: 'Charging',
};

const VoltageArray = [
	4057, 4027, 4012, 4001, 3990, 3978, 3967, 3958, 3948, 3940, 3925, 3918, 3907, 3895, 3883, 3868, 3858, 3852, 3841,
	3837, 3828, 3821, 3827, 3814, 3801, 3796, 3789, 3782, 3776, 3767, 3762, 3754, 3746, 3739, 3732, 3726, 3719, 3716,
	3709, 3703, 3697, 3693, 3687, 3683, 3679, 3673, 3671, 3666, 3661, 3658, 3655, 3653, 3650, 3646, 3642, 3639, 3638,
	3637, 3634, 3632, 3629, 3628, 3625, 3624, 3621, 3619, 3617, 3616, 3612, 3610, 3609, 3605, 3603, 3600, 3597, 3695,
	3593, 3590, 3586, 3582, 3578, 3573, 3567, 3564, 3559, 3554, 3590, 3585, 3578, 3576, 3571, 3567, 3565, 3560, 3552,
	3537, 3509, 3463, 3402, 3320, 3300,
];

function GetApproximateBatteryPercentage(BatteryVoltage?: any) {
	const nearestVoltageBand = VoltageArray.reduce((prev, curr) => {
		return Math.abs(curr - BatteryVoltage) < Math.abs(prev - BatteryVoltage) ? curr : prev;
	});
	log('Battery Percentage Remaining: ' + LogitechBatteryVoltageDict[nearestVoltageBand]);

	return LogitechBatteryVoltageDict[nearestVoltageBand];
}

function sendZone(zone?: any, shutdown = false) {
	const packet: any[] = [];
	packet[0] = LongMessage;
	packet[1] = ConnectionMode;
	packet[2] = RGBFeatureID;
	packet[3] = 0x30;
	packet[4] = zone;
	packet[5] = 0x01;

	const iX = vLedPositions[zone][0];
	const iY = vLedPositions[zone][1];
	let color;

	if (shutdown) {
		color = hexToRgb(shutdownColor);
	} else if (LightingMode == 'Forced') {
		color = hexToRgb(forcedColor);
	} else {
		color = leds.color(iX, iY);
	}

	packet[6] = color[0];
	packet[7] = color[1];
	packet[8] = color[2];
	packet[9] = 0x02;

	hid.write(packet, 20);
}

function clearLongReadBuffer() {
	hid.read([LongMessage, 0x01], 20);

	while (hid.getLastReadSize() > 0) {
		hid.read([ShortMessage, 0x01], 20);
	}
}

function Logitech_Long_Set(Mode?: any, data?: any) {
	clearLongReadBuffer();

	let packet = [LongMessage, Mode];
	data = data || [0x00, 0x00, 0x00];
	packet = packet.concat(data);
	hid.write(packet, 20);
	packet = hid.read(packet, 20);

	return packet.slice(4, 7);
}

function Logitech_FeatureID_Get(page?: any) {
	return Logitech_Long_Set(ConnectionMode, [0x00, 0x00].concat(page))[0];
}

function GrabIds() {
	const InfoPage = [0x00, 0x03];
	const InfoID = Logitech_FeatureID_Get(InfoPage);

	if (InfoID !== 0) {
		log('Device Info ID: ' + InfoID);
	}

	const EqualizerPage = [0x83, 0x10];
	EqualizerID = Logitech_FeatureID_Get(EqualizerPage);

	if (EqualizerID !== 0) {
		log('Device Equalizer ID: ' + EqualizerID);
	}

	const SidetonePage = [0x83, 0x00];
	SidetoneID = Logitech_FeatureID_Get(SidetonePage);

	if (SidetoneID !== 0) {
		log('Device Sidetone ID: ' + SidetoneID);
	}

	const ADCMeasurementPage = [0x1f, 0x20];
	ADCMeasurementID = Logitech_FeatureID_Get(ADCMeasurementPage);

	if (ADCMeasurementID !== 0) {
		log('Device Battery Measurement ID: ' + ADCMeasurementID);
	}

	const NamePage = [0x00, 0x05];
	const NameID = Logitech_FeatureID_Get(NamePage);

	if (NameID !== 0) {
		log('Device Name ID: ' + NameID);
	}

	const GKeyPage = [0x80, 0x10];
	GKeyID = Logitech_FeatureID_Get(GKeyPage);

	if (GKeyID !== 0) {
		log('GKey ID: ' + GKeyID);
	}

	const RGB8070Page = [0x80, 0x70];
	RGBFeatureID = Logitech_FeatureID_Get(RGB8070Page);

	if (RGBFeatureID === 0) {
		const RGB8071Page = [0x80, 0x71];
		RGBFeatureID = Logitech_FeatureID_Get(RGB8071Page);

		if (RGBFeatureID != 0) {
			log('Hero Mouse Found');
		}
	}

	if (RGBFeatureID != 0) {
		log('RGB Control ID : ' + RGBFeatureID);
	}
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3 && endpoint.usage === 0x0202 && endpoint.usage_page === 0xff43;
}
