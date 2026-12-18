import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'logitech/logitech-g635-headset',
	name: 'Logitech G635 Lightsync Headset',
	vendor: 'logitech',
	kind: 'headset',
	usb: [{ vid: 0x046d, pid: 0x0a89 }],
	grid: [2, 2],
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
let GKeyID;
let RGBFeatureID;
let ADCMeasurementID;
let SidetoneID;
let EqualizerID;

const WIRED = 0xff;

const ShortMessage = 0x10;
const LongMessage = 0x11;
const ConnectionMode = WIRED;

const vLedNames = ['Logo', 'Light Strip'];
const vLedPositions = [
	[0, 1],
	[0, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	GrabIds();
	SetDirectMode();

	sidetoneSetup();
	setSideTone();
}

export function render(): void {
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
