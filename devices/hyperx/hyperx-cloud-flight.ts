export const manifest: Manifest = {
	id: 'hyperx/hyperx-cloud-flight',
	name: 'HyperX Cloud Flight',
	vendor: 'hyperx',
	kind: 'headset',
	usb: [
		{ vid: 0x0951, pid: 0x16c4 },
		{ vid: 0x0951, pid: 0x1723 },
	],
	grid: [1, 1],
	conflicts: ['NGenuity.exe', 'NGenuity2.exe'],
	controls: [
		{
			property: 'batteryPollControl',
			label: 'Battery Poll Rate (Seconds)',
			step: '1',
			type: 'number',
			min: '1',
			max: '20',
			default: '15',
		},
	],
};

declare let batteryPollControl: any;

export function lacksOnBoardLeds() {
	return true;
}

const HeadsetStatusReportId = 0xff;
const BatteryReportId = 0x21;
const MicrophoneReportId = 0x00;

const HeadsetOnOffIndex = 1;
const HeadsetOnVal = 0x0c;
const HeadsetOffVal = 0x01;

const BatteryChargingIndex = 11;
const ChargingVal = 0x05;
const NotChargingVal = 0x03;

const MicrophoneIndex = 1;
const MicrophoneMutedVal = 0x04;
const MicrophoneUnmutedVal = 0x00;

const Headset = {
	headsetOn: null,
	headsetCharging: null,
};

let batteryPollInterval = 15000;
let savedPollTimer = Date.now();

const BatteryState = {
	Unknown: 0,
	Draining: 1,
	Charging: 2,
	ChargingFull: 3,
	Full: 4,
	WirelessCharging: 5,
};

export function onbatteryPollControlChanged() {
	batteryPollInterval = batteryPollControl * 1000;
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}

export function init(): void {
	host.addFeature('battery');
	battery.setBatteryState(BatteryState.Unknown);
	onbatteryPollControlChanged();
}

export function render(): void {
	GetHeadsetStatuses();
	PollBatteryStatus();
	CheckMicrophoneStatus();
	hid.pause(1000);
}

function GetHeadsetStatuses() {
	hid.setEndpoint(3, 0x0001, 0xff00, 0x0004);

	const sendPacket: any[] = [];
	sendPacket.push(0xff, 0x09, 0x00, 0xfd, 0x04, 0x00, 0xf1, 0x05, 0x81, 0x74, 0xb4, 0x01);
	hid.sendReport(sendPacket, 64);

	const reportId = [HeadsetStatusReportId];
	let readPacket: any[] = [];
	readPacket = hid.getReport(reportId, 64);

	if (Headset.headsetOn !== false && readPacket[HeadsetOnOffIndex] === HeadsetOffVal) {
		log('Headset is powered off...will be able to report statuses once powered back on.');
		Headset.headsetOn = false;
		Headset.headsetCharging = null;
		battery.setBatteryState(BatteryState.Unknown);
	} else if (!Headset.headsetOn && readPacket[HeadsetOnOffIndex] === HeadsetOnVal) {
		log('Headset is powered on.');
		savedPollTimer = Date.now();
		GetBatteryCharge();
		Headset.headsetOn = true;
	}

	if (Headset.headsetOn) {
		if (readPacket[BatteryChargingIndex] === ChargingVal) {
			if (Headset.headsetCharging !== true) {
				log('Headset is charging. Will be unable to estimate battery % while charging.');
			}

			Headset.headsetCharging = true;
		} else if (readPacket[BatteryChargingIndex] === NotChargingVal) {
			if (Headset.headsetCharging) {
				log('Stopped charging the headset.');
			}

			Headset.headsetCharging = false;
		}
	}
}

function PollBatteryStatus() {
	if (Date.now() - savedPollTimer < batteryPollInterval) {
		return;
	}

	savedPollTimer = Date.now();
	GetBatteryCharge();
}

function GetBatteryCharge() {
	hid.setEndpoint(3, 0x0303, 0xff53, 0x0003);

	const sendPacket: any[] = [];
	sendPacket.push(0x21, 0xff, 0x05);
	hid.write(sendPacket, 20);

	const reportId = [BatteryReportId];
	let readPacket: any[] = [];
	readPacket = hid.read(reportId, 20);

	if (readPacket[1] !== 0xff && readPacket[2] !== 0x05) {
		return;
	}

	const batteryVoltage = readPacket[4] | (readPacket[3] << 8);
	let batteryPercentage;

	if (batteryVoltage <= 3648) {
		batteryPercentage = 0.00125 * batteryVoltage;
	} else if (batteryVoltage > 3975) {
		batteryPercentage = 100;
	} else {
		batteryPercentage =
			0.00000002547505 * Math.pow(batteryVoltage, 4) -
			0.0003900299 * Math.pow(batteryVoltage, 3) +
			2.238321 * Math.pow(batteryVoltage, 2) -
			5706.256 * batteryVoltage +
			5452299;
	}

	batteryPercentage = Math.floor(batteryPercentage);

	log(`Battery Voltage: ${batteryVoltage} mV`);
	log(`Battery Percentage: ~${batteryPercentage}`);

	if (Headset.headsetCharging === true) {
		battery.setBatteryState(BatteryState.Charging);
	} else {
		if (batteryPercentage === 100) {
			battery.setBatteryState(BatteryState.Full);
		} else {
			battery.setBatteryState(BatteryState.Draining);
		}
	}

	battery.setBatteryLevel(batteryPercentage);
}

function CheckMicrophoneStatus() {
	hid.setEndpoint(3, 0x0001, 0xffc0, 0x0002);

	const reportId = [MicrophoneReportId];
	let readPacket: any[] = [];
	readPacket = hid.read(reportId, 2);

	if (readPacket[0] === 0x64 && readPacket[1] === 0x01) {
		readPacket = hid.read(reportId, 2);

		return;
	}

	if (readPacket[0] === 0x65) {
		if (readPacket[MicrophoneIndex] === MicrophoneUnmutedVal) {
			log('Microphone unmuted.');
		} else if (readPacket[MicrophoneIndex] === MicrophoneMutedVal) {
			log('Microphone muted.');
		}
	}
}
