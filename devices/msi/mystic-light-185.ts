export const manifest: Manifest = {
	id: 'msi/mystic-light-185',
	name: 'MSI Mystic Light (185 byte)',
	vendor: 'msi',
	kind: 'motherboard',
	usb: [{ vid: 0x1462, pid: 0x7c56 }],
	grid: [7, 1],
	conflicts: [
		'LedKeeper.exe',
		'Dragon Center',
		'DCv2.exe',
		'LightKeeperService.exe',
		'LightKeeperService2.exe',
		'MSI Center.exe',
	],
	controls: [
		{
			property: 'jrainbow1Leds',
			group: 'lighting',
			label: 'JRAINBOW 1 LED count',
			type: 'number',
			min: '0',
			max: '200',
			default: '0',
		},
		{
			property: 'jrainbow2Leds',
			group: 'lighting',
			label: 'JRAINBOW 2 LED count',
			type: 'number',
			min: '0',
			max: '240',
			default: '0',
		},
	],
};

declare let jrainbow1Leds: any;
declare let jrainbow2Leds: any;

const ONBOARD_LEDS = 6;
const JRAINBOW1_MAX = 200;
const JRAINBOW2_MAX = 240;
const SYNC_HEADER_LEDS = 40;
const SYNC_CORSAIR_LEDS = 120;
const PER_LED_LEDS = 240;
const MINIMUM_FIRMWARE = 6;

const SETTINGS_REPORT = 0x52;
const SETTINGS_LENGTH = 185;
const PER_LED_REPORT = 0x53;
const PER_LED_LENGTH = 5 + PER_LED_LEDS * 3;
const DIRECT_EFFECT = 0x25;
const STATIC_EFFECT = 0x01;

const J_RGB_1 = 1;
const J_PIPE_1 = 11;
const J_PIPE_2 = 21;
const J_RAINBOW_1 = 31;
const J_RAINBOW_2 = 42;
const J_CORSAIR = 53;
const J_CORSAIR_OUTER_LL120 = 64;
const ON_BOARD = 74;
const J_RGB_2 = 174;
const SPEED_FLAGS = 4;
const COLOR_FLAGS = 8;
const LED_COUNT = 10;

const CUSTOM_COLOR = 1 << 7;
const SYNC_ONBOARD = 1 << 0;
const SYNC_JRAINBOW1 = 1 << 1;
const SYNC_JRAINBOW2 = 1 << 2;
const SYNC_JCORSAIR = 1 << 3;
const SYNC_JPIPE1 = 1 << 4;
const SYNC_JPIPE2 = 1 << 5;
const BASIC_SYNC = CUSTOM_COLOR | SYNC_ONBOARD | SYNC_JPIPE1 | SYNC_JPIPE2;
const FULL_SYNC = BASIC_SYNC | SYNC_JRAINBOW1 | SYNC_JRAINBOW2 | SYNC_JCORSAIR;
const SYNC_JRGB = 1 << 7;

const names = ['Onboard 1', 'Onboard 2', 'Onboard 3', 'Onboard 4', 'Onboard 5', 'Onboard 6', 'JRGB'];
const positions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0],
];

const headerNames = ['JRAINBOW 1', 'JRAINBOW 2'];

let originalSettings: any = null;
let headerSizes = [0, 0];
let sync = true;

function headerCounts() {
	return [Math.min(Number(jrainbow1Leds) || 0, JRAINBOW1_MAX), Math.min(Number(jrainbow2Leds) || 0, JRAINBOW2_MAX)];
}

function firmwareVersion() {
	const request = new Array(64).fill(0xcc);
	request[0] = 0x01;
	request[1] = 0xb0;
	hid.write(request, 64);
	const response = hid.read([], 64, 1000);

	return hid.getLastReadSize() < 3 ? 0 : response[2];
}

function enablePerLed(syncHeaders?: any) {
	const packet = new Array(SETTINGS_LENGTH).fill(0);
	packet[0] = SETTINGS_REPORT;

	const tenByteZones = [J_RGB_1, J_PIPE_1, J_PIPE_2, J_CORSAIR_OUTER_LL120, J_RGB_2];
	for (let index = 0; index < 10; index++) {
		tenByteZones.push(ON_BOARD + index * 10);
	}
	for (const zone of tenByteZones.concat([J_RAINBOW_1, J_RAINBOW_2, J_CORSAIR])) {
		packet[zone] = STATIC_EFFECT;
	}
	packet[J_RAINBOW_1 + LED_COUNT] = 100;
	packet[J_RAINBOW_2 + LED_COUNT] = 100;

	const setFlags = (zone, speed) => {
		packet[zone + SPEED_FLAGS] = speed;
		packet[zone + COLOR_FLAGS] = CUSTOM_COLOR;
	};
	setFlags(J_RGB_1, 0x08);
	setFlags(J_PIPE_1, 0x2a);
	setFlags(J_PIPE_2, 0x2a);
	setFlags(J_RAINBOW_1, 0x29);
	setFlags(J_RAINBOW_2, 0x29);
	setFlags(J_CORSAIR_OUTER_LL120, 0x28);
	setFlags(J_RGB_2, 0x2a);
	for (let index = 1; index < 10; index++) {
		setFlags(ON_BOARD + index * 10, 0x28);
	}

	packet[J_CORSAIR + 4] = 0x29;
	packet[J_CORSAIR + 5] = 0x00;
	packet[J_CORSAIR + 8] = 0x82;
	packet[J_CORSAIR + 10] = 0x78;

	packet[ON_BOARD] = DIRECT_EFFECT;
	packet[ON_BOARD + SPEED_FLAGS] = 0x29 | SYNC_JRGB;
	if (syncHeaders) {
		packet[J_RAINBOW_1 + LED_COUNT] = SYNC_HEADER_LEDS;
		packet[J_RAINBOW_2 + LED_COUNT] = SYNC_HEADER_LEDS;
		packet[J_CORSAIR + 10] = SYNC_CORSAIR_LEDS;
		packet[ON_BOARD + COLOR_FLAGS] = FULL_SYNC;
	} else {
		packet[J_RAINBOW_1] = DIRECT_EFFECT;
		packet[J_RAINBOW_1 + LED_COUNT] = JRAINBOW1_MAX;
		packet[J_RAINBOW_2] = DIRECT_EFFECT;
		packet[J_RAINBOW_2 + LED_COUNT] = JRAINBOW2_MAX;
		packet[ON_BOARD + COLOR_FLAGS] = BASIC_SYNC;
	}

	return packet;
}

function perLedPacket(header1?: any, header2?: any) {
	const packet = new Array(PER_LED_LENGTH).fill(0);
	packet[0] = PER_LED_REPORT;
	packet[1] = DIRECT_EFFECT;
	packet[2] = header1;
	packet[3] = header2;

	return packet;
}

function putColor(packet?: any, index?: any, color?: any) {
	const at = 5 + index * 3;
	if (at + 3 <= packet.length) {
		packet[at] = color[0];
		packet[at + 1] = color[1];
		packet[at + 2] = color[2];
	}
}

function headerColors(name?: any, count?: any) {
	const colors: any[] = [];
	for (let index = 0; index < count; index++) {
		colors.push(subdevices.color(name, index, 0));
	}

	return colors;
}

export function ledNames() {
	return names;
}

export function ledPositions() {
	return positions;
}

export function init(): void {
	const firmware = firmwareVersion();
	if (firmware < MINIMUM_FIRMWARE) {
		log(`Lighting firmware ${firmware >> 4}.${firmware & 0x0f} is too old for per-LED control.`);

		return;
	}

	originalSettings = hid.getReport([SETTINGS_REPORT], SETTINGS_LENGTH);
	if (originalSettings && originalSettings.length === SETTINGS_LENGTH) {
		originalSettings[SETTINGS_LENGTH - 1] = 0;
	} else {
		originalSettings = null;
	}

	headerSizes = headerCounts();
	sync = headerSizes.every((size) => size <= SYNC_HEADER_LEDS);
	hid.sendReport(enablePerLed(sync), SETTINGS_LENGTH);

	for (let header = 0; header < headerNames.length; header++) {
		subdevices.create(headerNames[header]);
		subdevices.setName(headerNames[header], `MSI Mystic Light ${headerNames[header]}`);
		subdevices.setSize(headerNames[header], Math.max(headerSizes[header], 1), 1);
	}
}

export function render(): void {
	const onboard: any[] = [];
	for (let index = 0; index <= ONBOARD_LEDS; index++) {
		onboard.push(leds.color(positions[index][0], positions[index][1]));
	}
	const first = headerColors(headerNames[0], headerSizes[0]);
	const second = headerColors(headerNames[1], headerSizes[1]);

	const main = perLedPacket(0x06, 0x00);
	onboard.forEach((color, index) => putColor(main, index, color));

	if (sync) {
		first.forEach((color, index) => putColor(main, ONBOARD_LEDS + 1 + index, color));
		second.forEach((color, index) => putColor(main, ONBOARD_LEDS + 1 + SYNC_HEADER_LEDS + index, color));
	} else {
		[first, second].forEach((colors, header) => {
			const packet = perLedPacket(0x04, header);
			colors.forEach((color, index) => putColor(packet, index, color));
			hid.sendReport(packet, PER_LED_LENGTH);
			hid.pause(13);
		});
	}

	hid.sendReport(main, PER_LED_LENGTH);
}

export function shutdown() {
	if (originalSettings) {
		hid.sendReport(originalSettings, SETTINGS_LENGTH);
		hid.sendReport(originalSettings, SETTINGS_LENGTH);
	}
}

export function match() {
	return true;
}
