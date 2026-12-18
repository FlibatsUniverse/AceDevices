import { decimalToHex, getKeyByValue, littleEndian } from './binary';

export class ModernCorsairProtocol {
	[key: string]: any;
	static [key: string]: any;
	constructor(options: any = {}) {
		this.DeviceBufferSize = 1280;
		this.ConfiguredDeviceBuffer = false;

		this.config = {
			IsLightingController: typeof options.IsLightingController === 'boolean' ? options.IsLightingController : false,
			developmentFirmwareVersion:
				typeof options.developmentFirmwareVersion === 'string' ? options.developmentFirmwareVersion : 'Unknown',
			LedChannelSpacing: typeof options.LedChannelSpacing === 'number' ? options.LedChannelSpacing : 0,
			ReportCounts: typeof options.ReportCounts === 'boolean' ? options.ReportCounts : true,
		};

		this.KeyCodes = [];
		this.KeyCount = 0;

		this.ConnectionTypes = Object.freeze({
			WiredCommand: 0x08,
			WirelessCommand: 0x09,
		});
		this.ConnectionType = this.ConnectionTypes.WiredCommand;

		this.CommandIds = Object.freeze({
			setProperty: 0x01,
			getProperty: 0x02,
			closeHandle: 0x05,
			writeEndpoint: 0x06,
			streamEndpoint: 0x07,
			readEndpoint: 0x08,
			checkHandle: 0x09,
			openEndpoint: 0x0d,
			pingDevice: 0x12,
			confirmChange: 0x15,
		});

		this.Modes = Object.freeze({
			Hardware: 0x01,
			0x01: 'Hardware',
			Software: 0x02,
			0x02: 'Software',
		});

		this.Properties = Object.freeze({
			pollingRate: 0x01,
			brightness: 0x02,
			mode: 0x03,
			angleSnap: 0x07,
			idleMode: 0x0d,
			batteryLevel: 0x0f,
			batteryStatus: 0x10,
			vid: 0x11,
			pid: 0x12,
			firmware: 0x13,
			BootLoaderFirmware: 0x14,
			WirelessChipFirmware: 0x15,
			dpiProfile: 0x1e,
			dpiMask: 0x1f,
			dpiX: 0x21,
			dpiY: 0x22,
			idleModeTimeout: 0x37,
			layout: 0x41,
			BrightnessLevel: 0x44,
			WinLockState: 0x45,
			LockedShortcuts: 0x4a,
			maxPollingRate: 0x96,
			ButtonResponseOptimization: 0xb0,
		});

		this.PropertyNames = Object.freeze({
			0x01: 'Polling Rate',
			0x02: 'HW Brightness',
			0x03: 'Mode',
			0x07: 'Angle Snapping',
			0x0d: 'Idle Mode',
			0x0f: 'Battery Level',
			0x10: 'Battery Status',
			0x11: 'Vendor Id',
			0x12: 'Product Id',
			0x13: 'Firmware Version',
			0x1e: 'DPI Profile',
			0x1f: 'DPI Mask',
			0x21: 'DPI X',
			0x22: 'DPI Y',
			0x37: 'Idle Mode Timeout',
			0x41: 'HW Layout',
			0x96: 'Max Polling Rate',
		});

		this.Endpoints = Object.freeze({
			Lighting: 0x01,
			Buttons: 0x02,
			PairingID: 0x05,
			FanRPM: 0x17,
			FanSpeeds: 0x18,
			FanStates: 0x1a,
			LedCount_3Pin: 0x1d,
			LedCount_4Pin: 0x1e,
			TemperatureData: 0x21,
			LightingController: 0x22,
			ErrorLog: 0x27,
		});

		this.EndpointNames = Object.freeze({
			0x01: 'Lighting',
			0x02: 'Buttons',
			0x17: 'Fan RPMs',
			0x08: 'Fan Speeds',
			0x1a: 'Fan States',
			0x1d: '3Pin Led Count',
			0x1e: '4Pin Led Count',
			0x21: 'Temperature Probes',
			0x22: 'Lighting Controller',
		});

		this.ChargingStates = Object.freeze({
			1: 'Charging',
			2: 'Discharging',
			3: 'Fully Charged',
		});

		this.ResponseIds = Object.freeze({
			firmware: 0x02,
			command: 0x06,
			openEndpoint: 0x0d,
			closeEndpoint: 0x05,
			getRpm: 0x06,
			fanConfig: 0x09,
			temperatureData: 0x10,
			LedConfig: 0x0f,
		});

		this.Handles = Object.freeze({
			Lighting: 0x00,
			Background: 0x01,
			Auxiliary: 0x02,
		});

		this.HandleNames = Object.freeze({
			0x00: 'Lighting',
			0x01: 'Background',
			0x02: 'Auxiliary',
		});

		this.FanStates = Object.freeze({
			Disconnected: 0x01,
			Initializing: 0x04,
			Connected: 0x07,
		});

		this.FanTypes = Object.freeze({
			QL: 0x06,
			SpPro: 0x05,
		});

		this.PollingRates = Object.freeze({
			1: '125hz',
			2: '250hz',
			3: '500hz',
			4: '1000hz',
			5: '2000hz',
		});

		this.PollingRateNames = Object.freeze({
			'125hz': 1,
			'250hz': 2,
			'500hz': 3,
			'1000hz': 4,
			'2000hz': 5,
		});

		this.Layouts = Object.freeze({
			0x01: 'ANSI',
			ANSI: 0x01,
			0x02: 'ISO',
			ISO: 0x02,
		});

		this.KeyStates = Object.freeze({
			Disabled: 0,
			0: 'Disabled',
			Enabled: 1,
			1: 'Enabled',
		});
	}

	GetNameOfHandle(Handle?: any) {
		if (this.HandleNames.hasOwnProperty(Handle)) {
			return this.HandleNames[Handle];
		}

		return 'Unknown Handle';
	}

	log(Message?: any) {
		log(Message);
	}

	PingDevice() {
		let packet = [0x00, this.ConnectionType, this.CommandIds.pingDevice];
		hid.write(packet, this.GetBufferSize());
		packet = hid.read(packet, this.GetBufferSize());

		if (packet[2] !== 0x12) {
			return false;
		}

		return true;
	}

	SetKeyStates(Enabled?: any) {
		this.KeyCodes = [];

		for (let iIdx = 0; iIdx < this.KeyCount; iIdx++) {
			this.KeyCodes.push(Enabled);
		}

		this.WriteEndpoint('Background', this.Endpoints.Buttons, this.KeyCodes);
	}

	SetSingleKey(KeyID?: any, Enabled?: any) {
		this.KeyCodes[KeyID - 1] = Enabled;

		this.WriteEndpoint('Background', this.Endpoints.Buttons, this.KeyCodes);
	}

	SetDeviceBufferSize(BufferSize?: any) {
		this.DeviceBufferSize = BufferSize;
		this.ConfiguredDeviceBuffer = true;
	}

	GetBufferSize() {
		if (!this.ConfiguredDeviceBuffer) {
			this.FindBufferLength();
		}

		return this.DeviceBufferSize;
	}

	FindBufferLength() {
		if (this.DeviceBufferSize === 1280 || !this.ConfiguredDeviceBuffer) {
			this.log(`Device Buffer Length Unknown. Attempting to read it from device!`);

			hid.write([0x00, this.ConnectionType, this.CommandIds.pingDevice], 1024);
			hid.read([0x00], 1024);

			const ReadLength = hid.getLastReadSize();

			if (ReadLength !== 0) {
				this.DeviceBufferSize = ReadLength;
				this.log(`Buffer length set to ${this.DeviceBufferSize}`);
				this.ConfiguredDeviceBuffer = true;

				return;
			}

			this.log(`Failed to read from the device. We'll attempt to refetch write/read lengths later...`);
		}
	}

	FetchFirmware() {
		const data = this.ReadProperty(this.Properties.firmware);

		if (this.CheckError(data, 'FetchFirmware')) {
			return 'Unknown';
		}

		const firmwareString = `${data[4]}.${data[5]}.${data[6]}`;
		log(`Firmware Version: [${firmwareString}]`, { toFile: true });

		if (this.config.developmentFirmwareVersion !== 'Unknown') {
			log(`Developed on Firmware [${this.config.developmentFirmwareVersion}]`, { toFile: true });
		}

		return firmwareString;
	}

	SetDPI(DPI?: any) {
		const CurrentDPI = this.FetchProperty('DPI X');

		if (CurrentDPI !== DPI) {
			log(`Current device DPI is [${CurrentDPI}], Desired value is [${DPI}]. Setting DPI!`);
			this.SetProperty(this.Properties.dpiX, DPI);
			this.SetProperty(this.Properties.dpiY, DPI);

			log(`DPI X is now [${this.FetchProperty(this.Properties.dpiX)}]`);
			log(`DPI Y is now [${this.FetchProperty(this.Properties.dpiX)}]`);
		}
	}

	FetchBatteryStatus() {
		const BatteryLevel = this.FetchProperty(this.Properties.batteryLevel);
		const ChargingState = this.FetchProperty(this.Properties.batteryStatus);

		return [BatteryLevel, ChargingState];
	}

	CheckError(Data?: any, Context?: any) {
		const hasError = Data[3] ?? false;

		if (!hasError) {
			return hasError;
		}

		const caller_line = new Error().stack.split('\n')[2];
		const caller_function = caller_line.slice(0, caller_line.indexOf('@'));
		const line_number = caller_line.slice(caller_line.lastIndexOf(':') + 1);
		const caller_context = `${caller_function}():${line_number}`;

		switch (Data[3]) {
			case 1:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: Invalid Value Set!`);
				break;

			case 3:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: Operation Failed!`);
				break;

			case 5:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: Property is not supported on this device!`);
				break;

			case 9:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: Property is read only!`);
				break;
			case 13:
			case 55:
				return 0;
			default:
				log(`${caller_context} CorsairProtocol Error [${hasError}]: ${Context}`);
		}

		return hasError;
	}

	CheckAndSetProperty(PropertyId?: any, Value?: any) {
		if (typeof PropertyId === 'string') {
			PropertyId = getKeyByValue(this.PropertyNames, PropertyId);
		}

		const CurrentValue = this.FetchProperty(PropertyId);

		if (CurrentValue !== Value) {
			log(
				`Device ${this.PropertyNames[PropertyId]} is currently [${CurrentValue}]. Desired Value is [${Value}]. Setting Property!`,
			);

			this.SetProperty(PropertyId, Value);
			hid.read([0x00], this.GetBufferSize(), 5);

			const NewValue = this.FetchProperty(PropertyId);
			log(`Device ${this.PropertyNames[PropertyId]} is now [${NewValue}]`);

			return NewValue === Value;
		}

		return true;
	}

	FetchProperty(PropertyId?: any) {
		if (typeof PropertyId === 'string') {
			PropertyId = getKeyByValue(this.PropertyNames, PropertyId);
		}

		const data = this.ReadProperty(PropertyId);

		if (data.length === 0) {
			return -1;
		}

		return littleEndian(data.slice(4, 7));
	}

	SetProperty(PropertyId?: any, Value?: any) {
		if (typeof PropertyId === 'string') {
			PropertyId = getKeyByValue(this.PropertyNames, PropertyId);
		}

		let packet = [
			0x00,
			this.ConnectionType,
			this.CommandIds.setProperty,
			PropertyId,
			0x00,
			Value & 0xff,
			(Value >> 8) & 0xff,
			(Value >> 16) & 0xff,
		];
		hid.write(packet, this.GetBufferSize());
		packet = hid.read(packet, this.GetBufferSize());

		const ErrorCode = this.CheckError(packet, `SetProperty`);

		if (ErrorCode === 1) {
			log(
				`Failed to set Property [${this.PropertyNames[PropertyId]}, ${decimalToHex(PropertyId, 2)}]. [${Value}] is an Invalid Value`,
			);

			return ErrorCode;
		}

		if (ErrorCode === 3) {
			log(
				`Failed to set Property [${this.PropertyNames[PropertyId]}, ${decimalToHex(PropertyId, 2)}]. Are you sure it's supported?`,
			);

			return ErrorCode;
		}

		if (ErrorCode === 9) {
			log(
				`Failed to set Property [${this.PropertyNames[PropertyId]}, ${decimalToHex(PropertyId, 2)}]. The device says this is a read only property!`,
			);

			return ErrorCode;
		}

		return 0;
	}

	ReadProperty(PropertyId?: any) {
		do {
			hid.read([0x00], 65, 3);
		} while (hid.getLastReadSize() > 0);

		let packet = [0x00, this.ConnectionType, this.CommandIds.getProperty, PropertyId, 0x00];
		hid.write(packet, this.GetBufferSize());
		packet = hid.read(packet, this.GetBufferSize());

		const ErrorCode = this.CheckError(packet, `ReadProperty`);

		if (ErrorCode) {
			log(
				`Failed to read Property [${this.PropertyNames[PropertyId]}, ${decimalToHex(PropertyId, 2)}]. Are you sure it's supported?`,
			);

			return [];
		}

		return packet;
	}

	OpenHandle(Handle?: any, Endpoint?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}
		let packet = [0x00, this.ConnectionType, this.CommandIds.openEndpoint, Handle, Endpoint];
		hid.write(packet, this.GetBufferSize());
		packet = hid.read(packet, this.GetBufferSize());

		const ErrorCode = this.CheckError(packet, `OpenEndpoint`);

		if (ErrorCode) {
			log(
				`Failed to open Endpoint [${this.EndpointNames[Endpoint]}, ${decimalToHex(Endpoint, 2)}] on Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Are you sure it's supported and wasn't already open?`,
			);
		}

		return ErrorCode;
	}

	CloseHandle(Handle?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}
		let packet = [0x00, this.ConnectionType, this.CommandIds.closeHandle, 1, Handle];
		hid.write(packet, this.GetBufferSize());
		packet = hid.read(packet, this.GetBufferSize());

		const ErrorCode = this.CheckError(packet, `CloseEndpoint`);

		if (ErrorCode) {
			log(`Failed to close Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. was it even open?`);
		}

		return ErrorCode;
	}

	CloseHandleIfOpen(Handle?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}

		if (this.IsHandleOpen(Handle)) {
			log(`${this.GetNameOfHandle(Handle)} Handle is open. Closing...`);
			this.CloseHandle(Handle);
		}
	}

	IsHandleOpen(Handle?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}
		let packet = [0x00, this.ConnectionType, this.CommandIds.checkHandle, Handle, 0x00];
		hid.read(packet, this.GetBufferSize());
		hid.write(packet, this.GetBufferSize());
		packet = hid.read(packet, this.GetBufferSize());

		const isOpen = packet[3] !== 3;

		return isOpen;
	}

	CheckHandle(Handle?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}
		let packet = [0x00, this.ConnectionType, this.CommandIds.checkHandle, Handle, 0x00];
		hid.write(packet, this.GetBufferSize());
		packet = hid.read(packet, this.GetBufferSize());

		const ErrorCode = this.CheckError(packet, `CheckHandle`);

		if (ErrorCode) {
			this.CloseHandle(Handle);
			log(`Failed to check Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Did you open it?`);

			return ErrorCode;
		}

		return packet;
	}

	ReadEndpoint(Handle?: any, Endpoint?: any, Command?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}

		if (this.IsHandleOpen(Handle)) {
			log(
				`CorsairProtocol: Handle is already open: [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Attempting to close...`,
			);
			this.CloseHandle(Handle);
		}

		const ErrorCode = this.OpenHandle(Handle, Endpoint);

		if (ErrorCode) {
			this.CloseHandle(Handle);
			log(
				`CorsairProtocol: Failed to open Device Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Aborting ReadEndpoint operation.`,
			);

			return [];
		}

		hid.write([0x00, this.ConnectionType, this.CommandIds.readEndpoint, Handle], this.GetBufferSize());

		let Data: any[] = [];
		Data = hid.read([0x00], this.GetBufferSize());

		let RetryCount = 4;

		do {
			RetryCount--;
			hid.write([0x00, this.ConnectionType, this.CommandIds.readEndpoint, Handle], this.GetBufferSize());
			Data = hid.read(Data, this.GetBufferSize());

			if (this.ResponseIds[Data[4]] !== this.ResponseIds[Command]) {
				log(
					`Invalid Command Read: Got [${this.ResponseIds[Data[2]]}][${Data[4]}], Wanted [${this.ResponseIds[Command]}][${Command}]`,
				);
			}
		} while (this.ResponseIds[Data[4]] !== this.ResponseIds[Command] && RetryCount > 0);

		this.CloseHandle(Handle);

		return Data;
	}

	WriteEndpoint(Handle?: any, Endpoint?: any, Data?: any) {
		if (typeof Handle === 'string') {
			Handle = this.Handles[Handle];
		}

		if (this.IsHandleOpen(Handle)) {
			log(
				`CorsairProtocol: Handle is already open: [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Attempting to close...`,
			);

			this.CloseHandle(Handle);
		}

		let ErrorCode = this.OpenHandle(Handle, Endpoint);

		if (ErrorCode) {
			log(
				`CorsairProtocol: Failed to open Device Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}]. Aborting WriteEndpoint operation.`,
			);

			return ErrorCode;
		}

		let packet = [
			0x00,
			this.ConnectionType,
			this.CommandIds.writeEndpoint,
			Handle,
			Data.length & 0xff,
			(Data.length >> 8) & 0xff,
			0x00,
			0x00,
		];
		packet.push(...Data);

		hid.write(packet, this.GetBufferSize());

		hid.read([0x00], this.GetBufferSize());

		packet = hid.read([0x00], this.GetBufferSize());

		ErrorCode = this.CheckError(packet, `WriteEndpoint`);

		if (ErrorCode) {
			log(`Failed to Write to Handle [${this.GetNameOfHandle(Handle)}, ${decimalToHex(Handle, 2)}].`);
		}

		this.CloseHandle(Handle);

		return ErrorCode;
	}

	SendRGBData(RGBData?: any) {
		const InitialHeaderSize = 8;
		const HeaderSize = 4;
		let BytesSent = 0;

		if (this.config.IsLightingController) {
			RGBData.splice(0, 0, ...[0x12, 0x00]);
		}

		let TotalBytes = RGBData.length;
		const InitialPacketSize = this.GetBufferSize() - InitialHeaderSize;

		this.WriteLighting(RGBData.length, RGBData.splice(0, InitialPacketSize));

		TotalBytes -= InitialPacketSize;
		BytesSent += InitialPacketSize;

		while (TotalBytes > 0) {
			const BytesToSend = Math.min(this.GetBufferSize() - HeaderSize, TotalBytes);
			this.StreamLighting(RGBData.splice(0, BytesToSend));

			TotalBytes -= BytesToSend;
			BytesSent += BytesToSend;
		}
	}

	WriteLighting(LedCount?: any, RGBData?: any) {
		const packet: any[] = [];
		packet[0x00] = 0x00;
		packet[0x01] = this.ConnectionType;
		packet[0x02] = this.CommandIds.writeEndpoint;
		packet[0x03] = 0x00;
		packet[0x04] = LedCount & 0xff;
		packet[0x05] = LedCount >> 8;
		packet[0x06] = 0x00;
		packet[0x07] = 0x00;

		packet.push(...RGBData);

		hid.write(packet, this.GetBufferSize());

		const response = hid.read([0x00], this.GetBufferSize());

		this.CheckError(response, 'WriteLighting');
	}

	StreamLighting(RGBData?: any) {
		const packet: any[] = [];
		packet[0x00] = 0x00;
		packet[0x01] = this.ConnectionType;
		packet[0x02] = this.CommandIds.streamEndpoint;
		packet[0x03] = 0x00;
		packet.push(...RGBData);

		hid.write(packet, this.GetBufferSize());

		const response = hid.read([0x00], this.GetBufferSize());

		this.CheckError(response, 'StreamLighting');
	}

	SetMode(Mode?: any) {
		if (typeof Mode === 'string') {
			Mode = this.Modes[Mode];
		}

		let CurrentMode = this.FetchProperty(this.Properties.mode);

		this.CloseHandleIfOpen('Lighting');
		this.CloseHandleIfOpen('Background');
		this.CloseHandleIfOpen('Auxiliary');

		if (CurrentMode !== Mode) {
			log(`Setting Device Mode to ${this.Modes[Mode]}`);
			this.SetProperty(this.Properties.mode, Mode);
			CurrentMode = this.FetchProperty(this.Properties.mode);
			log(`Mode is now ${this.Modes[CurrentMode]}`);
		}
	}

	SetHWBrightness(Brightness?: any) {
		const HardwareBrightness = this.FetchProperty(this.Properties.brightness);

		if (HardwareBrightness !== Brightness) {
			log(`Hardware Level Brightness is ${HardwareBrightness / 10}%`);

			this.SetProperty(this.Properties.brightness, Brightness);

			this.ReadProperty(this.Properties.brightness);

			log(`Hardware Level Brightness is now ${this.FetchProperty(this.Properties.brightness) / 10}%`);
		}
	}

	SetAngleSnapping(AngleSnapping?: any) {
		const HardwareAngleSnap = this.FetchProperty(this.Properties.angleSnap);

		if (HardwareAngleSnap !== AngleSnapping) {
			log(`Device Angle Snapping is set to [${HardwareAngleSnap ? 'True' : 'False'}]`);

			this.SetProperty(this.Properties.angleSnap, AngleSnapping);

			const NewAngleSnap = this.FetchProperty(this.Properties.angleSnap);
			log(`Device Angle Snapping is now [${NewAngleSnap ? 'True' : 'False'}]`);
		}
	}

	FetchFanRPM() {
		if (fans.disabled()) {
			log('Fan Control is Disabled! Are you sure you want to try this?');

			return [];
		}

		const data = this.ReadEndpoint('Background', this.Endpoints.FanRPM, 0x06);

		if (data.length === 0) {
			log(`CorsairProtocol: Failed To Read Fan RPM's.`);

			return [];
		}

		const FanSpeeds: any[] = [];

		if (data[4] !== 6 && data[5] !== 0) {
			log("Failed to get Fan RPM's");
		}
		const fanCount = data[6];
		log(`CorsairProtocol: Device Reported [${fanCount}] Fan RPM's`);

		const fanSpeeds = data.slice(7, 7 + 2 * fanCount);

		for (let i = 0; i < fanCount; i++) {
			const fanData = fanSpeeds.splice(0, 2);
			const fanRPM = fanData[0] + (fanData[1] << 8);

			FanSpeeds[i] = fanRPM;
		}

		return FanSpeeds;
	}

	FetchFanStates() {
		const data = this.ReadEndpoint('Background', this.Endpoints.FanStates, 0x09);

		if (data.length === 0) {
			log(`CorsairProtocol: Failed To Read Fan States.`);

			return [];
		}

		if (data[4] !== 9 || data[5] !== 0) {
			log('Failed to get Fan Settings', { toFile: true });

			return [];
		}

		const FanCount = data[6];
		if (this.config.ReportCounts) log(`CorsairProtocol: Device Reported [${FanCount}] Fans`);

		const FanData = data.slice(7, 7 + FanCount);

		return FanData;
	}

	SetFanType() {
		const FanSettings = [0x00, 0x08, 0x06, 0x01, 0x11, 0x00, 0x00, 0x00, 0x0d, 0x00, 0x07];
		const offset = 11;

		for (let iIdx = 0; iIdx < 7; iIdx++) {
			FanSettings[offset + iIdx * 2] = 0x01;
			FanSettings[offset + iIdx * 2 + 1] = iIdx === 0 ? 0x01 : this.FanTypes.QL;
		}

		this.OpenHandle('Background', this.Endpoints.LedCount_4Pin);

		hid.write(FanSettings, this.GetBufferSize());
		hid.read([0x00], this.GetBufferSize());

		this.CloseHandle('Background');
	}

	FetchTemperatures() {
		const data = this.ReadEndpoint('Background', this.Endpoints.TemperatureData, 0x16);

		if (data.length === 0) {
			log(`CorsairProtocol: Failed To Read Temp Data.`);

			return [];
		}

		const ProbeTemps: any[] = [];

		if (data[4] === this.ResponseIds.temperatureData && data[5] === 0) {
			const ProbeCount = data[6];
			if (this.config.ReportCounts) log(`CorsairProtocol: Device Reported [${ProbeCount}] Temperature Probes`);

			const TempValues = data.slice(7, 7 + 3 * ProbeCount);

			for (let i = 0; i < data[6]; i++) {
				const probe = TempValues.slice(i * 3 + 1, i * 3 + 3);
				const temp = littleEndian(probe) / 10;

				ProbeTemps[i] = temp;
			}
		}

		return ProbeTemps;
	}
}
