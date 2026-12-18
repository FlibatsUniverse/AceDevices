import { ByteTracker, readInt16BigEndian } from '../../lib/razer';

export const manifest: Manifest = {
	id: 'razer/razer-info-finder',
	name: 'Razer Device Information Extractor',
	vendor: 'razer',
	kind: 'other',
	usb: [{ vid: 0x1532, pid: 0x0000 }],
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
			default: '009bde',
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
			property: 'deviceType',
			group: '',
			label: 'Testing Device Type',
			type: 'combobox',
			values: ['Keyboard', 'Mouse', 'Other'],
			default: 'Canvas',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let deviceType: any;

let macroTracker;

export function ledNames() {
	return Razer.getDeviceLEDNames();
}

export function ledPositions() {
	return Razer.getDeviceLEDPositions();
}

export function init(): void {
	Razer.setDeviceEndpoint(0, 0x0002, 0x0001);
	hid.setEndpoint(
		Razer.Config.deviceEndpoint[`interface`],
		Razer.Config.deviceEndpoint[`usage`],
		Razer.Config.deviceEndpoint[`usage_page`],
	);
	Razer.getDeviceTransactionID();
	Razer.detectSupportedFeatures();
	Razer.getDeviceLEDZones();
	Razer.setDeviceMode('Software Mode');
	Razer.setDeviceType(deviceType);
	Razer.setDeviceMacroProperties();
	Razer.setSoftwareLightingMode();
}

export function render(): void {
	detectInputs();
}

export function shutdown() {
	if (Razer.getDeviceType() === 'Mouse') {
		Razer.setModernMatrixEffect([0x00, 0x00, 0x03]);
		RazerMouse.setModernMouseLEDBrightness(100, 0);
	} else if (Razer.getDeviceType() === 'Keyboard') {
		Razer.setModernMatrixEffect([0x00, 0x05, 0x03]);
		RazerMouse.setModernMouseLEDBrightness(100, 5);
	}

	Razer.setDeviceMode('Hardware Mode');
}

function detectInputs() {
	hid.setEndpoint(1, 0x00000, 0x0001);

	const packet = hid.read([0x00], 16, 0);

	const currentMacroArray = packet.slice(1, 10);

	if (Razer.Config.SupportedFeatures.HyperspeedSupport) {
		hid.setEndpoint(1, 0x00000, 0x0001, 0x0006);
	} else {
		hid.setEndpoint(1, 0x00000, 0x0001, 0x0005);
	}

	const sleepPacket = hid.read([0x00], 16, 0);

	if (sleepPacket[0] === 0x05 && sleepPacket[1] === 0x09 && sleepPacket[2] === 0x03) {
		log(`Device woke from sleep. Reinitializing and restarting render loop.`);
		Razer.Config.deviceSleepStatus = false;
		hid.pause(3000);
	}

	if (sleepPacket[0] === 0x05 && sleepPacket[1] === 0x09 && sleepPacket[2] === 0x02) {
		log(`Device went to sleep. Suspending render loop until device wakes.`);
		Razer.Config.deviceSleepStatus = true;
	}

	hid.setEndpoint(
		Razer.Config.deviceEndpoint[`interface`],
		Razer.Config.deviceEndpoint[`usage`],
		Razer.Config.deviceEndpoint[`usage_page`],
	);

	if (!macroTracker) {
		macroTracker = new ByteTracker(currentMacroArray);
		spawnMacroHelpers();
		log('Macro Tracker Spawned.');
	}

	if (packet[0] === 0x04) {
		if (macroTracker.changed(currentMacroArray)) {
			processInputs(macroTracker.added, macroTracker.removed);
		}
	}
}

function spawnMacroHelpers() {
	if (Razer.getDeviceType() === 'Keyboard') {
		host.addFeature('keyboard');
	} else if (Razer.getDeviceType() === 'Mouse') {
		host.addFeature('mouse');
	}
}

function processInputs(Added?: any, Removed?: any) {
	for (let values = 0; values < Added.length; values++) {
		const input = Added.pop();

		if (Razer.getDeviceType() === 'Keyboard') {
			processKeyboardInputs(input);
		} else if (Razer.getDeviceType() === 'Mouse') {
			processMouseInputs(input);
		}
	}

	for (let values = 0; values < Removed.length; values++) {
		const input = Removed.pop();

		if (Razer.getDeviceType() === 'Keyboard') {
			processKeyboardInputs(input, true);
		} else if (Razer.getDeviceType() === 'Mouse') {
			processMouseInputs(input, true);
		}
	}
}

function processKeyboardInputs(input?: any, released = false) {
	if (input === 0x01) {
		return;
	}

	const eventData = { key: Razer.getInputDict()[input], keyCode: 0, released: released };
	log(`${Razer.getInputDict()[input]} Hit. Release Status: ${released}`);
	keyboard.sendEvent(eventData, 'Key Press');
}

function processMouseInputs(input?: any, released = false) {
	if (released) {
		if (input === 0x51) {
			log('DPI Clutch Released.');
		} else {
			const eventData = { buttonCode: 0, released: true, name: Razer.getInputDict()[input] };
			log(Razer.getInputDict()[input] + ' released.');
			mouse.sendEvent(eventData, 'Button Press');
		}

		return;
	}

	switch (input) {
		case 0x20:
			log('DPI Up');
			break;
		case 0x21:
			log('DPI Down');
			break;

		case 0x51:
			log('DPI Clutch Hit.');
			break;
		case 0x52:
			log('DPI Cycle Hit.');
			break;
		default:
			const eventData = { buttonCode: 0, released: false, name: Razer.getInputDict()[input] };
			log(Razer.getInputDict()[input] + ' hit.');
			mouse.sendEvent(eventData, 'Button Press');
	}
}

export class deviceLibrary {
	[key: string]: any;
	static [key: string]: any;
	constructor() {
		this.mouseInputDict = {
			0x20: 'DPI Up',
			0x21: 'DPI Down',
			0x22: 'Right Back Button',
			0x23: 'Right Forward Button',
			0x50: 'Profile Button',
			0x51: 'DPI Clutch',
			0x52: 'DPI Cycle',
			0x54: 'Scroll Accel Button',
		};

		this.keyboardInputDict = {
			0x20: 'M1',
			0x21: 'M2',
			0x22: 'M3',
			0x23: 'M4',
		};
	}
}

const razerDeviceLibrary = new deviceLibrary();

export class RazerProtocol {
	[key: string]: any;
	static [key: string]: any;
	constructor() {
		this.DeviceModes = {
			'Hardware Mode': 0x00,
			'Factory Mode': 0x02,
			'Software Mode': 0x03,
			0x00: 'Hardware Mode',
			0x02: 'Factory Mode',
			0x03: 'Software Mode',
		};

		this.DeviceResponses = {
			0x01: 'Device Busy',
			0x02: 'Command Success',
			0x03: 'Command Failure',
			0x04: 'Command Time Out',
			0x05: 'Command Not Supported',
		};

		this.LEDIDs = {
			Scroll_Wheel: 0x01,
			Battery: 0x02,
			Logo: 0x03,
			Backlight: 0x04,
			Macro: 0x05,
			Game: 0x06,
			Underglow: 0x0a,
			Red_Profile: 0x0c,
			Green_Profile: 0x0d,
			Blue_Profile: 0x0e,
			Unknown6: 0x0f,
			Right_Side_Glow: 0x10,
			Left_Side_Glow: 0x11,
			Charging: 0x20,
			0x01: 'Scroll_Wheel',
			0x02: 'Battery',
			0x03: 'Logo',
			0x04: 'Backlight',
			0x05: 'Macro',
			0x06: 'Game',
			0x0a: 'Underglow',
			0x0c: 'Red_Profile',
			0x0d: 'Green_Profile',
			0x0e: 'Blue_Profile',
			0x0f: 'Unknown6',
			0x10: 'Right_Side_Glow',
			0x11: 'Left_Side_Glow',
			0x20: 'Charging',
		};

		this.Config = {
			TransactionID: 0x1f,

			AdditionalDeviceTransactionIDs: [],

			AdditionalDeviceFirmwareVersions: [],

			AdditionalDeviceSerialNumbers: [],

			NumberOfLEDs: -1,

			LEDsPerPacket: -1,

			DeviceType: 'Mouse',

			HighPollingRateSupport: false,

			LastSerial: [],

			LegacyLEDsFound: [],

			deviceEndpoint: { interface: 0, usage: 0x0002, usage_page: 0x0001 },

			deviceSleepStatus: false,

			DeviceLEDNames: [],

			DeviceLEDPositions: [],

			DeviceLedIndexes: [],

			DeviceProductId: 0x00,

			inputDict: {},

			SupportedFeatures: {
				BatterySupport: false,
				DPIStageSupport: false,
				PollingRateSupport: false,
				FirmwareVersionSupport: false,
				SerialNumberSupport: false,
				DeviceModeSupport: false,
				HyperspeedSupport: false,
				ScrollAccelerationSupport: false,
				ScrollModeSupport: false,
				SmartReelSupport: false,
				IdleTimeoutSupport: false,
				LowPowerPercentage: false,
				Hyperflux: false,
			},
		};
	}

	setDeviceEndpoint(deviceInterface?: any, usage?: any, usage_page?: any) {
		this.Config.deviceEndpoint = { interface: deviceInterface, usage: usage, usage_page: usage_page };
	}

	getDeviceProductId() {
		return this.Config.DeviceProductId;
	}
	setDeviceProductId(productId?: any) {
		this.Config.DeviceProductId = productId;
	}

	setTransactionID(TransactionID?: any) {
		this.Config.TransactionID = TransactionID;
	}

	getDeviceType() {
		return this.Config.DeviceType;
	}
	setDeviceType(DeviceType?: any) {
		this.Config.DeviceType = DeviceType;
	}

	getInputDict() {
		return this.Config.inputDict;
	}
	setInputDict(InputDict?: any) {
		this.Config.inputDict = InputDict;
	}

	getNumberOfLEDs() {
		return this.Config.NumberOfLEDs;
	}

	setNumberOfLEDs(NumberOfLEDs?: any) {
		this.Config.NumberOfLEDs = NumberOfLEDs;
	}

	getDeviceLEDNames() {
		return this.Config.DeviceLEDNames;
	}
	setDeviceLEDNames(DeviceLEDNames?: any) {
		this.Config.DeviceLEDNames = DeviceLEDNames;
	}

	getDeviceLEDPositions() {
		return this.Config.DeviceLEDPositions;
	}
	setDeviceLEDPositions(DeviceLEDPositions?: any) {
		this.Config.DeviceLEDPositions = DeviceLEDPositions;
	}

	getDeviceLEDIndexes() {
		return this.Config.DeviceLedIndexes;
	}
	setDeviceLEDIndexes(DeviceLedIndexes?: any) {
		this.Config.DeviceLedIndexes = DeviceLedIndexes;
	}

	detectSupportedFeatures() {
		const BatterySupport = this.getDeviceBatteryLevel();

		if (BatterySupport > -1) {
			this.Config.SupportedFeatures.BatterySupport = true;
			host.addFeature('battery');
		}
		const DPIStageSupport: any = RazerMouse.getDeviceDPIStages();

		if (DPIStageSupport > -1) {
			this.Config.SupportedFeatures.DPIStageSupport = true;
		}
		const PollingRateSupport = this.getDevicePollingRate();

		if (PollingRateSupport > -1) {
			this.Config.SupportedFeatures.PollingRateSupport = true;
		}
		const FirmwareVersionSupport: any = this.getDeviceFirmwareVersion();

		if (FirmwareVersionSupport > -1) {
			this.Config.SupportedFeatures.FirmwareVersionSupport = true;
		}
		const SerialNumberSupport: any = this.getDeviceSerial();

		if (SerialNumberSupport > -1) {
			this.Config.SupportedFeatures.SerialNumberSupport = true;
		}
		const DeviceModeSupport = this.getDeviceMode();

		if (DeviceModeSupport > -1) {
			this.Config.SupportedFeatures.DeviceModeSupport = true;
		}
		const HyperspeedSupport = this.getCurrentlyConnectedDongles();

		if (HyperspeedSupport !== -1) {
			this.Config.SupportedFeatures.HyperspeedSupport = true;
		}
		const ScrollAccelerationSupport = RazerMouse.getDeviceScrollAccel();

		if (ScrollAccelerationSupport > -1) {
			this.Config.SupportedFeatures.ScrollAccelerationSupport = true;
		}
		const ScrollModeSupport = RazerMouse.getDeviceScrollMode();

		if (ScrollModeSupport > -1) {
			this.Config.SupportedFeatures.ScrollModeSupport = true;
		}
		const SmartReelSupport = RazerMouse.getDeviceSmartReel();

		if (SmartReelSupport > -1) {
			this.Config.SupportedFeatures.SmartReelSupport = true;
		}
		const IdleTimeoutSupport = this.getDeviceIdleTimeout();

		if (IdleTimeoutSupport > -1) {
			this.Config.SupportedFeatures.IdleTimeoutSupport = true;
		}

		const lowBatteryPercentageSupport = this.getDeviceLowPowerPercentage();

		if (lowBatteryPercentageSupport > -1) {
			this.Config.SupportedFeatures.LowPowerPercentage = true;
		}
	}

	ConfigPacketSendNoResponse(packet?: any, TransactionID = this.Config.TransactionID) {
		this.StandardPacketSend(packet, TransactionID);
		hid.pause(10);
	}

	ConfigPacketSend(packet?: any, TransactionID = this.Config.TransactionID): any {
		this.StandardPacketSend(packet, TransactionID);
		hid.pause(10);

		const returnPacket = this.ConfigPacketRead();
		let errorCode = 0;

		if (returnPacket[0] !== undefined) {
			errorCode = returnPacket[0];
		}

		return [returnPacket, errorCode];
	}

	ConfigPacketRead(TransactionID = this.Config.TransactionID) {
		let returnPacket: any[] = [];

		returnPacket = hid.getReport([0x00, 0x00, TransactionID], 91);

		return returnPacket.slice(1, 90);
	}

	StandardPacketSend(data?: any, TransactionID = this.Config.TransactionID) {
		let packet = [0x00, 0x00, TransactionID, 0x00, 0x00, 0x00];
		packet = packet.concat(data);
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

				const returnPacket = this.ConfigPacketRead(TransactionID);
				const Serialpacket = returnPacket.slice(8, 23);

				if (Serialpacket.every((item) => item !== 0)) {
					const SerialString = String.fromCharCode(...Serialpacket);

					devicesFound = this.checkDeviceTransactionID(TransactionID, SerialString, devicesFound);
					this.ConfigPacketRead(TransactionID);
				}

				hid.pause(400);
			}
		} while (devicesFound === 0);
	}

	checkDeviceTransactionID(TransactionID?: any, SerialString?: any, devicesFound?: any) {
		if (SerialString.length === 15 && devicesFound === 0) {
			this.Config.TransactionID = TransactionID;
			devicesFound++;
			log('Valid Serial Returned:' + SerialString);
			log(`Device Transaction ID: ${TransactionID.toString(16)}`);
			this.Config.LastSerial = SerialString;
		} else if (SerialString.length === 15 && devicesFound > 0 && this.Config.LastSerial !== SerialString) {
			if (SerialString in this.Config.AdditionalDeviceSerialNumbers) {
				return devicesFound;
			}

			log('Multiple Devices Found, Assuming this is a Hyperspeed Dongle and has more than 1 device connected.');
			this.Config.SupportedFeatures.HyperspeedSupport = true;
			this.Config.AdditionalDeviceTransactionIDs.push(TransactionID);
			log(`Additional Devices Transaction ID: ${TransactionID.toString(16)}`);
			log('Valid Serial Returned:' + SerialString);
			this.Config.AdditionalDeviceSerialNumbers.push(SerialString);
			this.Config.LastSerial = SerialString;
		}

		return devicesFound;
	}
	setDeviceMacroProperties() {
		if (this.getDeviceType() === 'Keyboard') {
			this.setInputDict(razerDeviceLibrary.keyboardInputDict);
		} else {
			this.setInputDict(razerDeviceLibrary.mouseInputDict);
		}
	}

	getDeviceChargingStatus() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x02, 0x07, 0x84]);

		if (errorCode !== 2) {
			log('Error fetching Device Charging Status. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket !== undefined) {
			const batteryStatus = returnPacket[9];

			log('Charging Status: ' + batteryStatus);

			if (batteryStatus === undefined || batteryStatus > 1 || batteryStatus < 0) {
				log(`Error fetching Device Charging Status. Device returned out of spec response. Response: ${batteryStatus}`, {
					toFile: true,
				});

				return -1;
			}

			return batteryStatus + 1;
		}

		return -3;
	}

	getDeviceBatteryLevel(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = this.ConfigPacketSend([0x02, 0x07, 0x80]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Device Battery Level. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket !== undefined) {
			if (returnPacket[9] !== undefined) {
				const batteryLevel = Math.floor((returnPacket[9] * 100) / 255);

				if (batteryLevel > 0) {
					log('Device Battery Level: ' + batteryLevel);

					return batteryLevel;
				}

				return -1;
			}

			return -1;
		}

		return -3;
	}

	getDeviceSerial(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = this.ConfigPacketSend([0x16, 0x00, 0x82]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Device Serial. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket !== undefined) {
			const Serialpacket = returnPacket.slice(8, 23);
			const SerialString = String.fromCharCode(...Serialpacket);

			log('Device Serial: ' + SerialString);

			return SerialString;
		}

		return -3;
	}

	getDeviceFirmwareVersion(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = this.ConfigPacketSend([0x02, 0x00, 0x81]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Device Firmware Version. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket !== undefined) {
			const FirmwareByte1 = returnPacket[8];
			const FirmwareByte2 = returnPacket[9];
			log('Firmware Version: ' + FirmwareByte1 + '.' + FirmwareByte2);

			return [FirmwareByte1, FirmwareByte2];
		}

		return -3;
	}

	getDeviceLEDZones() {
		const activeZones: any[] = [];

		for (let zones = 0; zones < 30; zones++) {
			RazerMouse.setModernMouseLEDBrightness(100, 0, true);

			const ledExists = RazerMouse.getModernMouseLEDBrightness(zones, true);

			if (ledExists === 100) {
				log(`LED Zone ${this.LEDIDs[zones]} Exists`, { toFile: true });
				activeZones.push(zones);
			}
		}

		if (activeZones.length > 0) {
			log('Device uses Modern Mouse Protocol for Lighting.', { toFile: true });

			return activeZones;
		}

		return -1;
	}

	getDeviceMode(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = this.ConfigPacketSend([0x02, 0x00, 0x84]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Current Device Mode. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[8] !== undefined) {
			const deviceMode = returnPacket[8];
			log('Current Device Mode: ' + this.DeviceModes[deviceMode]);

			return deviceMode;
		}

		return -3;
	}

	setDeviceMode(mode?: any, retryAttempts = 5) {
		let errorCode: any = 0;
		let attempts = 0;

		do {
			const returnValues = this.ConfigPacketSend([0x02, 0x00, 0x04, this.DeviceModes[mode]]);
			errorCode = returnValues[1];

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error Setting Device Mode. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return this.getDeviceMode();
	}

	getDeviceLowPowerPercentage(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = this.ConfigPacketSend([0x01, 0x07, 0x81]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Device Low Power Percentage. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[8] !== undefined) {
			const lowPowerPercentage = Math.ceil((returnPacket[8] * 100) / 255);
			log(`Low Battery Mode Percentage: ${lowPowerPercentage}%`);

			return lowPowerPercentage;
		}

		return -3;
	}

	getDevicePollingRate() {
		let pollingRate;
		const [returnPacket, errorCode] = Razer.ConfigPacketSend([0x01, 0x00, 0x85]);

		if (errorCode !== 2) {
			log('Error fetching Current Device Polling Rate. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[8] !== 0 && returnPacket[8] !== undefined) {
			pollingRate = returnPacket[8];
			log('Polling Rate: ' + 1000 / pollingRate + 'Hz', { toFile: true });

			return pollingRate;
		}
		const [secondaryreturnPacket, secondaryErrorCode] = Razer.ConfigPacketSend([0x01, 0x00, 0xc0]);

		if (secondaryErrorCode !== 2) {
			log('Error fetching Current Device High Polling Rate. Error Code: ' + secondaryErrorCode, { toFile: true });

			if (secondaryErrorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (secondaryreturnPacket[9] !== 0 && secondaryreturnPacket[9] !== undefined) {
			pollingRate = secondaryreturnPacket[9];
			log('Polling Rate: ' + 8000 / pollingRate + 'Hz', { toFile: true });
			this.Config.HighPollingRateSupport = true;

			return pollingRate;
		}

		return -3;
	}

	getDeviceIdleTimeout() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x02, 0x07, 0x83]);

		if (errorCode !== 2) {
			log('Error fetching Current Device Idle Timeout Setting. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[8] !== undefined && returnPacket[9] !== undefined) {
			const idleTimeout = readInt16BigEndian([returnPacket[8], returnPacket[9]]);
			log(`Current Device Idle Timeout: ${idleTimeout} Seconds.`);

			return idleTimeout;
		}

		return -3;
	}

	setSoftwareLightingMode() {
		const ModernMatrix = this.getModernMatrixEffect();

		if (ModernMatrix > -1) {
			this.setModernSoftwareLightingMode();
		} else if (this.Config.MouseType === 'Modern') {
			this.setLegacyMatrixEffect();
		}
	}

	setLegacyMatrixEffect() {
		const returnValues = this.ConfigPacketSend([0x02, 0x03, 0x0a, 0x05, 0x00]);

		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Legacy Matrix Effect. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	getModernMatrixEffect() {
		const returnValues = this.ConfigPacketSend([0x06, 0x0f, 0x82, 0x00]);

		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error fetching Modern Matrix Effect. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	setModernMatrixEffect(data?: any) {
		const returnValues = this.ConfigPacketSend([0x06, 0x0f, 0x02].concat(data));

		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Modern Matrix Effect. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	setModernSoftwareLightingMode() {
		return this.setModernMatrixEffect([0x00, 0x00, 0x08, 0x01, 0x01]);
	}

	getChargingDockBrightness() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x01, 0x07, 0x82]);

		if (errorCode !== 2) {
			log('Error fetching Charging Dock Brightness. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[10] !== undefined && returnPacket[10] > -1) {
			const dockBrightness = returnPacket[10];
			log('Dock Brightness: ' + dockBrightness, { toFile: true });

			return dockBrightness;
		}

		return -3;
	}

	setChargingDockBrightness(brightness?: any) {
		const returnValues = this.ConfigPacketSend([0x01, 0x07, 0x02, brightness]);
		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Charging Dock Brightness. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	setDonglePairingMode() {
		const returnValues = this.ConfigPacketSend([0x01, 0x00, 0x46, 0x01]);

		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Hyperspeed Dongle to Pairing Mode. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	getCurrentlyConnectedDongles() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x07, 0x00, 0xbf], 0x0c);

		if (errorCode !== 2) {
			log(
				'Error fetching Devices Currently Connected to Hyperspeed Dongle. Error Code: ' +
					this.DeviceResponses[errorCode],
				{ toFile: true },
			);

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket !== undefined) {
			if (
				returnPacket[10] === undefined ||
				returnPacket[11] === undefined ||
				returnPacket[13] === undefined ||
				returnPacket[14] === undefined
			) {
				log('Error fetching Devices Currently Connected to dongle, due to out of spec packet response.', {
					toFile: true,
				});

				return -2;
			}

			const device1ConnectionStatus = returnPacket[1];
			const device2ConnectionStatus = returnPacket[4];

			const PID1 = returnPacket[10].toString(16) + returnPacket[11].toString(16);
			const PID2 = returnPacket[13].toString(16) + returnPacket[14].toString(16);
			const pairedPids: any[] = [];

			if (PID1 !== 'ffff') {
				log('Paired Receiver ID 1: 0x' + PID1, { toFile: true });
				pairedPids.push(PID1);
			}

			if (PID2 !== 'ffff') {
				log('Paired Receiver ID 2: 0x' + PID2, { toFile: true });
				pairedPids.push(PID2);
			}

			if (device1ConnectionStatus === 0x01) {
				log(`Device 1 with PID 0x${PID1} is connected.`, { toFile: true });
			}

			if (device2ConnectionStatus === 0x01) {
				log(`Device 2 with PID 0x${PID2} is connected.`, { toFile: true });
			}

			return pairedPids;
		}

		return -3;
	}

	getNumberOfPairedDongles() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x04, 0x00, 0x87], 0x88);

		if (errorCode !== 2) {
			log('Error fetching number of devices current paired to dongle. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket !== undefined) {
			let numberOfPairedDongles = 0;

			if (returnPacket[8] === 0x02 && returnPacket[9] === 0x02 && returnPacket[10] === 0x00) {
				log('Dongle has single paired device.', { toFile: true });
				numberOfPairedDongles = 1;
			}

			if (returnPacket[8] === 0x02 && returnPacket[9] === 0x01 && returnPacket[10] === 0x01) {
				log('Dongle has 2 Paired devices.', { toFile: true });
				numberOfPairedDongles = 2;
			}

			return numberOfPairedDongles;
		}

		return -3;
	}

	setKeyboardDeviceColor(NumberOfLEDs?: any, RGBData?: any, packetidx?: any) {
		this.StandardPacketSend(
			[NumberOfLEDs * 3 + 5, 0x0f, 0x03, 0x00, 0x00, packetidx, 0x00, NumberOfLEDs].concat(RGBData),
		);
	}
}

const Razer = new RazerProtocol();

class RazerMouseFunctions {
	[key: string]: any;
	static [key: string]: any;
	constructor() {}

	setDeviceLOD(asymmetricLOD?: any, liftOffDistance?: any) {
		const returnValues = Razer.ConfigPacketSend([
			0x04,
			0x0b,
			0x0b,
			0x00,
			0x04,
			asymmetricLOD ? 0x02 : 0x01,
			liftOffDistance - 1,
		]);
		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Device Lift Off Distance. Error Code: ' + Razer.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	getDeviceCurrentDPI() {
		const [returnPacket, errorCode] = Razer.ConfigPacketSend([0x07, 0x04, 0x85, 0x00]);

		if (errorCode !== 2) {
			log('Error fetching Current Device DPI. Error Code: ' + Razer.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket !== undefined) {
			if (
				returnPacket[9] === undefined ||
				returnPacket[10] === undefined ||
				returnPacket[11] === undefined ||
				returnPacket[12] === undefined
			) {
				log('Error fetching Current Device DPI. Device returned out of spec response', { toFile: true });

				return -2;
			}

			const dpiX = returnPacket[9] * 256 + returnPacket[10];
			const dpiY = returnPacket[11] * 256 + returnPacket[12];
			(log('Current DPI X Value: ' + dpiX), { toFile: true });
			(log('Current DPI Y Value: ' + dpiY), { toFile: true });

			return [dpiX, dpiY];
		}

		return -3;
	}

	getDeviceDPIStages(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = Razer.ConfigPacketSend([0x26, 0x04, 0x86, 0x01]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Device Onboard DPI Stages. Error Code: ' + Razer.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket !== undefined) {
			const numberOfStages = returnPacket[10];
			const currentStage = returnPacket[9];

			const dpi1X = readInt16BigEndian([returnPacket[12], returnPacket[13]]);
			const dpi1Y = readInt16BigEndian([returnPacket[14], returnPacket[15]]);
			const dpi2X = readInt16BigEndian([returnPacket[19], returnPacket[20]]);
			const dpi2Y = readInt16BigEndian([returnPacket[21], returnPacket[22]]);
			const dpi3X = readInt16BigEndian([returnPacket[26], returnPacket[27]]);
			const dpi3Y = readInt16BigEndian([returnPacket[28], returnPacket[29]]);
			const dpi4X = readInt16BigEndian([returnPacket[33], returnPacket[34]]);
			const dpi4Y = readInt16BigEndian([returnPacket[35], returnPacket[36]]);
			const dpi5X = readInt16BigEndian([returnPacket[40], returnPacket[41]]);
			const dpi5Y = readInt16BigEndian([returnPacket[42], returnPacket[43]]);

			log('Current Hardware DPI Stage: ' + currentStage, { toFile: true });
			log('Number of Hardware DPI Stages: ' + numberOfStages, { toFile: true });
			log('DPI Stage 1 X Value: ' + dpi1X, { toFile: true });
			log('DPI Stage 1 Y Value: ' + dpi1Y, { toFile: true });
			log('DPI Stage 2 X Value: ' + dpi2X, { toFile: true });
			log('DPI Stage 2 Y Value: ' + dpi2Y, { toFile: true });
			log('DPI Stage 3 X Value: ' + dpi3X, { toFile: true });
			log('DPI Stage 3 Y Value: ' + dpi3Y, { toFile: true });
			log('DPI Stage 4 X Value: ' + dpi4X, { toFile: true });
			log('DPI Stage 4 Y Value: ' + dpi4Y, { toFile: true });
			log('DPI Stage 5 X Value: ' + dpi5X, { toFile: true });
			log('DPI Stage 5 Y Value: ' + dpi5Y, { toFile: true });

			return [numberOfStages, currentStage, dpi1X, dpi1Y, dpi2X, dpi2Y, dpi3X, dpi3Y, dpi4X, dpi4Y, dpi5X, dpi5Y];
		}

		return -3;
	}

	getDeviceScrollMode(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = Razer.ConfigPacketSend([0x02, 0x02, 0x94]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Current Device Scroll Mode. Error Code: ' + Razer.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[9] !== undefined) {
			const ScrollMode = returnPacket[9];
			log('Free Scroll is set to: ' + ScrollMode, { toFile: true });

			return ScrollMode;
		}

		return -3;
	}

	setDeviceScrollMode(ScrollMode?: any, retryAttempts = 5) {
		let errorCode: any = 0;
		let attempts = 0;

		do {
			const returnValues = Razer.ConfigPacketSend([0x02, 0x02, 0x14, 0x01, ScrollMode ? 0x01 : 0x00]);
			errorCode = returnValues[1];

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error setting Current Device Scroll Mode. Error Code: ' + Razer.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	getDeviceScrollAccel(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = Razer.ConfigPacketSend([0x02, 0x02, 0x96]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Current Scroll Acceleration Setting. Error Code: ' + Razer.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[9] !== undefined) {
			if (returnPacket[9] < 2 && returnPacket[9] >= 0) {
				const ScrollAccel = returnPacket[9];
				log('Scroll Acceleration is set to: ' + ScrollAccel, { toFile: true });

				return ScrollAccel;
			}

			return -2;
		}

		return -3;
	}

	setDeviceScrollAccel(ScrollAccel?: any, retryAttempts = 5) {
		let errorCode: any = 0;
		let attempts = 0;

		do {
			const returnValues = Razer.ConfigPacketSend([0x02, 0x02, 0x16, 0x01, ScrollAccel ? 0x01 : 0x00]);
			errorCode = returnValues[1];

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error setting Device Scroll Acceleration Mode. Error Code: ' + Razer.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	getDeviceSmartReel(retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = Razer.ConfigPacketSend([0x02, 0x02, 0x97]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error fetching Current Device Smart Reel Setting. Error Code: ' + Razer.DeviceResponses[errorCode], {
				toFile: true,
			});

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[9] !== undefined) {
			if (returnPacket[9] < 2 && returnPacket[9] >= 0) {
				const SmartReel = returnPacket[9];
				log('Smart Reel is set to: ' + SmartReel, { toFile: true });

				return SmartReel;
			}
		}

		return -3;
	}

	setDeviceSmartReel(SmartReel?: any, retryAttempts = 5) {
		let errorCode: any = 0;
		let attempts = 0;

		do {
			const returnValues = Razer.ConfigPacketSend([0x02, 0x02, 0x17, 0x01, SmartReel ? 0x01 : 0x00]);
			errorCode = returnValues[1];

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error setting Device Smart Reel Mode. Error Code: ' + Razer.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}

	setMouseLighting(RGBData?: any, NumberOfLEDs = Razer.getNumberOfLEDs(), hyperflux = false) {
		if (Razer.getDeviceProductId() === 0x0046) {
			Razer.StandardPacketSend(
				[NumberOfLEDs * 3 + 5, 0x03, 0x0c, 0x00, 0x00, 0x00, 0x00, NumberOfLEDs - 1].concat(RGBData),
			);
		} else {
			Razer.StandardPacketSend(
				[NumberOfLEDs * 3 + 5, 0x0f, 0x03, hyperflux ? 1 : 0, 0x00, 0x00, 0x00, NumberOfLEDs - 1].concat(RGBData),
			);
		}
	}

	getModernMouseLEDBrightness(led = 0, detection = false, retryAttempts = 5) {
		let errorCode: any = 0;
		let returnPacket: any[] = [];
		let attempts = 0;

		do {
			[returnPacket, errorCode] = Razer.ConfigPacketSend([0x03, 0x0f, 0x84, 0x00, led]);

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			if (!detection) {
				log('Error fetching Modern Mouse LED Brightness. Error Code: ' + Razer.DeviceResponses[errorCode], {
					toFile: true,
				});
			}

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		if (returnPacket[10] !== undefined) {
			const brightness = returnPacket[10] ?? 0;
			log(`LED ${led} is set to ${(brightness * 100) / 255}% brightness.`, { toFile: true });

			return (brightness * 100) / 255;
		}

		return -3;
	}

	setModernMouseLEDBrightness(brightness?: any, led = 0, detection = false, retryAttempts = 5) {
		let errorCode: any = 0;
		let attempts = 0;

		do {
			const returnValues = Razer.ConfigPacketSend([0x03, 0x0f, 0x04, 0x01, led, (brightness * 255) / 100]);
			errorCode = returnValues[1];

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			if (!detection) {
				log('Error setting Modern Mouse LED Brightness. Error Code: ' + Razer.DeviceResponses[errorCode], {
					toFile: true,
				});
			}

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		return 0;
	}
}

const RazerMouse = new RazerMouseFunctions();

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 0 ||
		endpoint.interface === 1 ||
		endpoint.interface === 2 ||
		endpoint.interface === 3 ||
		endpoint.interface === 4
	);
}
