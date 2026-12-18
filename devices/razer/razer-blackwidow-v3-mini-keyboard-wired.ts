import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-blackwidow-v3-mini-keyboard-wired',
	name: 'Razer Blackwidow V3 Mini',
	vendor: 'razer',
	kind: 'keyboard',
	usb: [{ vid: 0x1532, pid: 0x0258 }],
	grid: [15, 6],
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

let savedPollTimer = Date.now();
const PollModeInternal = 15000;

const vKeys = [
	0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33,
	34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 45, 47, 48, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 61, 62, 63, 64, 65, 66,
	70, 74, 75, 76, 77, 78, 79,

	71,
];

const vLedNames = [
	'Esc',
	'1',
	'2',
	'3',
	'4',
	'5',
	'6',
	'7',
	'8',
	'9',
	'0',
	'-_',
	'=+',
	'Backspace',
	'Del',
	'Tab',
	'Q',
	'W',
	'E',
	'R',
	'T',
	'Y',
	'U',
	'I',
	'O',
	'P',
	'[',
	']',
	'\\',
	'Page Up',
	'CapsLock',
	'A',
	'S',
	'D',
	'F',
	'G',
	'H',
	'J',
	'K',
	'L',
	';',
	"'",
	'Enter',
	'Page Down',
	'Left Shift',
	'Z',
	'X',
	'C',
	'V',
	'B',
	'N',
	'M',
	',',
	'.',
	'/',
	'Right Shift',
	'Up Arrow',
	'Insert',
	'Left Ctrl',
	'Left Win',
	'Left Alt',
	'Space',
	'Right Alt',
	'Fn',
	'Right Ctrl',
	'Left Arrow',
	'Down Arrow',
	'Right Arrow',
	'Razer Logo',
];

const vLedPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
	[7, 0],
	[8, 0],
	[9, 0],
	[10, 0],
	[11, 0],
	[12, 0],
	[13, 0],
	[14, 0],
	[0, 1],
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[5, 1],
	[6, 1],
	[7, 1],
	[8, 1],
	[9, 1],
	[10, 1],
	[11, 1],
	[12, 1],
	[13, 1],
	[14, 1],
	[0, 2],
	[1, 2],
	[2, 2],
	[3, 2],
	[4, 2],
	[5, 2],
	[6, 2],
	[7, 2],
	[8, 2],
	[9, 2],
	[10, 2],
	[11, 2],
	[12, 2],
	[14, 2],
	[0, 3],
	[1, 3],
	[2, 3],
	[3, 3],
	[4, 3],
	[5, 3],
	[6, 3],
	[7, 3],
	[8, 3],
	[9, 3],
	[10, 3],
	[11, 3],
	[12, 3],
	[13, 3],
	[0, 4],
	[1, 4],
	[2, 4],
	[6, 4],
	[9, 4],
	[10, 4],
	[11, 4],
	[12, 4],
	[13, 4],
	[14, 4],

	[6, 5],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	Razer.getDeviceTransactionID();
	Razer.setAutomaticBatterySupport();

	Razer.getDeviceInfo();
	Razer.setDeviceMode(Razer.DeviceModes['SoftwareMode']);
	Razer.setSoftwareLightingModeType2();
}

export function render(): void {
	grabLighting();
	getDeviceBatteryStatus();
}

export function shutdown() {
	Razer.setDeviceMode(Razer.DeviceModes['HardwareMode']);
}

function getDeviceBatteryStatus() {
	if (Date.now() - savedPollTimer < PollModeInternal) {
		return;
	}

	savedPollTimer = Date.now();

	if (Razer.Config.BatterySupport) {
		const battstatus = Razer.getDeviceChargingStatus();
		const battlevel = Razer.getDeviceBatteryLevel();

		battery.setBatteryState(battstatus);
		battery.setBatteryLevel(battlevel);
	}
}

function grabLighting(shutdown = false) {
	const RGBData: any[] = [];
	let TotalLedCount = 80;

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		let col;
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}
		const iLedIdx = vKeys[iIdx] * 3;
		RGBData[iLedIdx] = col[0];
		RGBData[iLedIdx + 1] = col[1];
		RGBData[iLedIdx + 2] = col[2];
	}

	let packetCount = 0;

	while (TotalLedCount > 0) {
		const ledsToSend = TotalLedCount >= 15 ? 15 : TotalLedCount;

		TotalLedCount -= ledsToSend;
		Razer.setKeyboardDeviceColor(ledsToSend, RGBData.splice(0, (ledsToSend + 1) * 3), packetCount);
		packetCount++;
	}
}

class RazerProtocol {
	[key: string]: any;
	static [key: string]: any;
	constructor() {
		this.DeviceModes = {
			HardwareMode: 0x00,
			FactoryMode: 0x02,
			SoftwareMode: 0x03,
		};

		this.LEDIDs = {
			Scroll_Wheel: 0x01,
			Battery: 0x02,
			Logo: 0x03,
			Backlight: 0x04,
			Macro: 0x05,
			Game: 0x06,
			Red_Profile: 0x0c,
			Green_Profile: 0x0d,
			Blue_Profile: 0x0e,
			Unknown6: 0x0f,
			Right_Side: 0x10,
			Left_Side: 0x11,
			Charging: 0x20,
		};

		this.Config = {
			TransactionID: 0x1f,

			AdditionalDeviceTransactionIDs: [],

			AdditionalDeviceFirmwareVersions: [],

			AdditionalDeviceSerialNumbers: [],

			PacketWrites: 1,

			PacketReads: 1,

			NumberOfLEDs: -1,

			LEDsPerPacket: -1,
			MouseType: 'Modern',

			BatterySupport: false,

			HyperspeedSupport: false,

			LastFirmwareVersion: [],

			LastSerial: [],
		};
	}

	setTransactionID(TransactionID?: any) {
		this.Config.TransactionID = TransactionID;
	}

	setPacketReads(PacketReads?: any) {
		this.Config.PacketReads = PacketReads;
	}

	setPacketWrites(PacketWrites?: any) {
		this.Config.PacketWrites = PacketWrites;
	}

	setNumberOfLEDs(NumberOfLEDs?: any) {
		this.Config.NumberOfLEDs = NumberOfLEDs;
	}

	setMouseType(MouseType?: any) {
		this.Config.MouseType = MouseType;
	}

	setAutomaticBatterySupport() {
		const batterylevel = this.getDeviceBatteryLevel();

		if (batterylevel > 0) {
			host.addFeature('battery');
			this.Config.BatterySupport = true;
		}
	}

	setBatterySupport(BatterySupport?: any) {
		this.Config.BatterySupport = BatterySupport;

		if (BatterySupport) {
			host.addFeature('battery');
		}
	}

	ConfigPacketSend(packet?: any, TransactionID = this.Config.TransactionID) {
		for (let packetLoop = 0; packetLoop < this.Config.PacketWrites; packetLoop++) {
			this.StandardPacketSend(packet, TransactionID);
			hid.pause(10);
		}
	}

	ConfigPacketRead(TransactionID = this.Config.TransactionID) {
		let returnpacket: any[] = [];

		for (let readLoop = 0; readLoop < this.Config.PacketReads; readLoop++) {
			returnpacket = hid.getReport([0x00, 0x00, TransactionID], 91);
		}

		return returnpacket.slice(9, 90);
	}

	StandardPacketSend(data?: any, TransactionID = this.Config.TransactionID) {
		const packet = [0x00, 0x00, TransactionID, 0x00, 0x00, 0x00];
		data = data || [0x00, 0x00, 0x00];
		packet.push(...data);
		packet[89] = this.CalculateCrc(packet);
		hid.sendReport(packet, 91);
	}

	CalculateCrc(report?: any) {
		let iCrc = 0;

		for (let iIdx = 3; iIdx < 89; iIdx++) {
			iCrc ^= report[iIdx];
		}

		return iCrc;
	}

	getDeviceTransactionID() {
		const possibleTransactionIDs = [0x1f, 0x2f, 0x3f, 0x4f, 0x5f, 0x6f, 0x7f, 0x8f, 0x9f];
		let devicesFound = 0;

		do {
			for (let testTransactionID = 0x00; testTransactionID < possibleTransactionIDs.length; testTransactionID++) {
				const TransactionID = possibleTransactionIDs[testTransactionID];
				const packet = [0x02, 0x00, 0x82];
				this.ConfigPacketSend(packet, TransactionID);

				const returnpacket = this.ConfigPacketRead(TransactionID);
				const Serialpacket = returnpacket.slice(0, 15);

				if (Serialpacket.every((item) => item !== 0)) {
					const SerialString = String.fromCharCode(...Serialpacket);

					devicesFound = this.checkDeviceTransactionID(TransactionID, SerialString, devicesFound);
				}
			}
		} while (devicesFound === 0);
	}

	checkDeviceTransactionID(TransactionID?: any, SerialString?: any, devicesFound?: any) {
		if (SerialString.length === 15 && devicesFound === 0) {
			this.Config.TransactionID = TransactionID;
			devicesFound++;
			log('Valid Serial Returned:' + SerialString);
			this.Config.LastSerial = SerialString;
		} else if (SerialString.length === 15 && devicesFound > 0 && this.Config.LastSerial !== SerialString) {
			if (SerialString in this.Config.AdditionalDeviceSerialNumbers) {
				return devicesFound;
			}

			log('Multiple Devices Found, Assuming this is a Hyperspeed Dongle and has more than 1 device connected.');
			this.Config.HyperspeedSupport = true;
			this.Config.AdditionalDeviceTransactionIDs.push(TransactionID);
			log('Valid Serial Returned:' + SerialString);
			this.Config.AdditionalDeviceSerialNumbers.push(SerialString);
			this.Config.LastSerial = SerialString;
		}

		return devicesFound;
	}

	getDeviceTransactionIDFirmware() {
		const possibleTransactionIDs = [0x1f, 0x2f, 0x3f, 0x4f, 0x5f, 0x6f, 0x7f, 0x8f, 0x9f];
		let devicesFound = 0;

		do {
			for (let testTransactionID = 0x00; testTransactionID < possibleTransactionIDs.length; testTransactionID++) {
				const TransactionID = possibleTransactionIDs[testTransactionID];
				const packet = [0x02, 0x00, 0x81];
				this.ConfigPacketSend(packet, TransactionID);

				const returnpacket = this.ConfigPacketRead(TransactionID);
				const FirmwareVersion = returnpacket.slice(0, 2);

				devicesFound = this.checkDeviceTransactionID(TransactionID, FirmwareVersion, devicesFound);
			}
		} while (devicesFound === 0);
	}

	checkDeviceTransactionIDFirmware(TransactionID?: any, FirmwareVersion?: any, devicesFound?: any) {
		if ((FirmwareVersion[0] !== 0 && devicesFound === 0) || (FirmwareVersion[1] !== 0 && devicesFound === 0)) {
			this.Config.TransactionID = TransactionID;
			devicesFound++;
			log('Valid Firmware Version Reported:' + FirmwareVersion);
			this.Config.LastFirmwareVersion = FirmwareVersion;
		} else if (
			(FirmwareVersion[0] !== 0 && devicesFound > 0 && this.Config.LastFirmwareVersion[0] !== FirmwareVersion[0]) ||
			(FirmwareVersion[1] !== 0 && devicesFound > 0 && this.Config.LastFirmwareVersion[1] !== FirmwareVersion[1])
		) {
			if (FirmwareVersion in this.Config.AdditionalDeviceFirmwareVersions) {
				return devicesFound;
			}

			log('Multiple Devices Found, Assuming this is a Hyperspeed Dongle and has more than 1 device connected.');
			this.Config.HyperspeedSupport = true;
			this.Config.AdditionalDeviceTransactionIDs.push(TransactionID);
			this.Config.AdditionalDeviceFirmwareVersions.push(FirmwareVersion);
			log('Valid Firmware Version Reported:' + FirmwareVersion);
			this.Config.LastFirmwareVersion = FirmwareVersion;
		}

		return devicesFound;
	}

	getDeviceInfo() {
		this.getDeviceFirmwareVersion();
		this.getDeviceSerial();
		this.getDeviceMode();
	}

	getDeviceMode() {
		const packet = [0x02, 0x00, 0x84];
		this.ConfigPacketSend(packet);

		const returnpacket = this.ConfigPacketRead();
		const deviceMode = returnpacket[0];
		log('Current Device Mode: ' + deviceMode);

		return deviceMode;
	}

	getDeviceChargingStatus() {
		const packet = [0x02, 0x07, 0x84];
		this.ConfigPacketSend(packet);

		const returnpacket = this.ConfigPacketRead();
		const batteryStatus = returnpacket[1];
		log('Charging Status: ' + batteryStatus);

		return batteryStatus + 1;
	}

	getDeviceBatteryLevel() {
		const packet = [0x02, 0x07, 0x80];
		this.ConfigPacketSend(packet);

		const returnpacket = this.ConfigPacketRead();
		const batteryLevel = Math.floor((returnpacket[1] * 100) / 255);
		log('Device Battery Level: ' + batteryLevel);

		return batteryLevel;
	}

	getDeviceSerial() {
		const packet = [0x16, 0x00, 0x82];
		this.ConfigPacketSend(packet);

		const returnpacket = this.ConfigPacketRead();

		const Serialpacket = returnpacket.slice(0, 15);
		const SerialString = String.fromCharCode(...Serialpacket);
		log('Device Serial: ' + SerialString);

		return SerialString;
	}

	getDeviceFirmwareVersion() {
		const packet = [0x02, 0x00, 0x81];
		this.ConfigPacketSend(packet);

		const returnpacket = this.ConfigPacketRead();
		const FirmwareByte1 = returnpacket[0];
		const FirmwareByte2 = returnpacket[1];
		log('Firmware Version: ' + FirmwareByte1 + '.' + FirmwareByte2);

		return [FirmwareByte1, FirmwareByte2];
	}

	getDeviceDPI() {
		const packet = [0x26, 0x04, 0x86, 0x01];
		this.ConfigPacketSend(packet);

		let returnpacket = this.ConfigPacketRead();
		returnpacket = this.ConfigPacketRead();
		log(returnpacket);
	}

	getDevicePollingRate() {
		const packet = [0x01, 0x00, 0x85];
		this.ConfigPacketSend(packet);

		const returnpacket = this.ConfigPacketRead();
		const pollingRate = returnpacket[0];
		log('Polling Rate: ' + pollingRate);
	}

	setDeviceMode(mode?: any) {
		const packet = [0x02, 0x00, 0x04, this.DeviceModes[mode]];
		this.ConfigPacketSend(packet);
		this.ConfigPacketRead();
	}

	setDeviceLowPowerPercentage(lowPowerPercentage = 15) {
		const packet = [0x01, 0x07, 0x01, Math.floor((lowPowerPercentage * 100) / 255)];
		this.ConfigPacketSend(packet);
	}

	setDevicePollingRate(pollingRate = 1000) {
		const packet = [0x01, 0x00, 0x05, 1000 / pollingRate];
		this.ConfigPacketSend(packet);
	}

	setDeviceLOD(asymmetricLOD = true, liftOffDistance = 1) {
		const packet = [0x04, 0x0b, 0x0b, 0x00, 0x04, asymmetricLOD ? 0x02 : 0x01, liftOffDistance - 1];
		this.ConfigPacketSend(packet);
	}

	setDeviceSoftwareDPI(dpi?: any) {
		const packet = [0x07, 0x04, 0x05, 0x00, Math.floor(dpi / 256), dpi % 256, Math.floor(dpi / 256), dpi % 256];
		this.ConfigPacketSend(packet);
		hid.pause(20);
	}

	setDeviceDPI(stage = 1, dpiStages = 5, dpi1 = 500, dpi2 = 1000, dpi3 = 2000, dpi4 = 3000, dpi5 = 6000) {
		const packet = [0x26, 0x04, 0x06, 0x01, stage, dpiStages, 0x00];

		packet[7] = Math.floor(dpi1 / 256);
		packet[8] = dpi1 % 256;
		packet[9] = Math.floor(dpi1 / 256);
		packet[10] = dpi1 % 256;
		packet[11] = 0x00;
		packet[12] = 0x00;
		packet[13] = 0x01;
		packet[14] = Math.floor(dpi2 / 256);
		packet[15] = dpi2 % 256;
		packet[16] = Math.floor(dpi2 / 256);
		packet[17] = dpi2 % 256;
		packet[18] = 0x00;
		packet[19] = 0x00;
		packet[20] = 0x02;
		packet[21] = Math.floor(dpi3 / 256);
		packet[22] = dpi3 % 256;
		packet[23] = Math.floor(dpi3 / 256);
		packet[24] = dpi3 % 256;
		packet[25] = 0x00;
		packet[26] = 0x00;
		packet[27] = 0x03;
		packet[28] = Math.floor(dpi4 / 256);
		packet[29] = dpi4 % 256;
		packet[30] = Math.floor(dpi4 / 256);
		packet[31] = dpi4 % 256;
		packet[32] = 0x00;
		packet[33] = 0x00;
		packet[34] = 0x04;
		packet[35] = Math.floor(dpi5 / 256);
		packet[36] = dpi5 % 256;
		packet[37] = Math.floor(dpi5 / 256);
		packet[38] = dpi5 % 256;

		this.ConfigPacketSend(packet);
		hid.pause(50);
		this.getDeviceDPI();
	}

	setDeviceScrollMode(ScrollMode = false) {
		const packet = [0x02, 0x02, 0x14, 0x01, ScrollMode ? 0x01 : 0x00];
		this.ConfigPacketSend(packet);
	}

	setDeviceScrollAccel(ScrollAccel = false) {
		const packet = [0x02, 0x02, 0x16, 0x01, ScrollAccel ? 0x01 : 0x00];
		this.ConfigPacketSend(packet);
	}

	setDeviceSmartReel(SmartReel = false) {
		const packet = [0x02, 0x02, 0x17, 0x01, SmartReel ? 0x01 : 0x00];
		this.ConfigPacketSend(packet);
	}

	setLEDState(led?: any, saving?: any, state?: any) {
		const packet = [0x03, 0x03, 0x00, saving ? 0x01 : 0x00, led, state ? 0x01 : 0x00];
		this.StandardPacketSend(packet);
	}

	setStandardLEDEffect(zone?: any) {
		const packet = [0x03, 0x03, 0x02, 0x00, zone];
		this.StandardPacketSend(packet);
	}

	setExtendedMatrixEffect(data?: any) {
		const packet = [0x06, 0x0f, 0x02];
		data = data || [0x00, 0x00, 0x00];
		packet.push(...data);
		this.StandardPacketSend(packet);
	}

	setSoftwareLightingModeType() {
		this.setExtendedMatrixEffect([0x00, 0x00, 0x08, 0x00, 0x00]);
	}

	setSoftwareLightingModeType2() {
		this.setExtendedMatrixEffect([0x00, 0x00, 0x08, 0x01, 0x01]);
	}

	setMouseLighting(RGBData?: any) {
		if (this.Config.MouseType === 'Modern') {
			this.setModernMouseDeviceColor(RGBData);
		} else {
			this.setStandardMouseLEDColor(RGBData);
		}
	}

	setStandardMouseLEDColor(zone?: any, rgbdata?: any) {
		const packet = [0x05, 0x03, 0x01, 0x00, zone, rgbdata[0], rgbdata[1], rgbdata[2]];
		this.StandardPacketSend(packet);
	}

	setModernMouseDeviceColor(RGBData?: any) {
		const packet = [this.Config.NumberOfLEDs * 3 + 5, 0x0f, 0x03, 0x00, 0x00, 0x00, 0x00, this.Config.NumberOfLEDs];
		packet.push(...RGBData);
		this.StandardPacketSend(packet);
	}

	setKeyboardDeviceColor(NumberOfLEDs?: any, RGBData?: any, packetidx?: any) {
		const packet = [NumberOfLEDs * 3 + 5, 0x0f, 0x03, 0x00, 0x00, packetidx, 0x00, NumberOfLEDs];
		packet.push(...RGBData);
		this.StandardPacketSend(packet);
	}
}

const Razer = new RazerProtocol();

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 3;
}
