import { hexToRgb } from '../../lib/color';
import { ByteTracker, readInt16BigEndian } from '../../lib/razer';

export const manifest: Manifest = {
	id: 'razer/razer-blackwidow-v4-pro',
	name: 'Razer Blackwidow V4 Pro',
	vendor: 'razer',
	kind: 'keyboard',
	usb: [{ vid: 0x1532, pid: 0x028d }],
	grid: [22, 10],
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
let macroTracker;

export function ledNames() {
	return Razer.getDeviceLEDNames();
}

export function ledPositions() {
	return Razer.getDeviceLEDPositions();
}

export function init(): void {
	deviceInitialization();
}

export function render(): void {
	detectInputs();

	if (!Razer.Config.deviceSleepStatus) {
		grabLighting();
		getDeviceBatteryStatus();
	}
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		grabLighting('#000000');
	} else {
		grabLighting(shutdownColor);
		Razer.setModernMatrixEffect([0x00, 0x00, 0x03]);
	}
}

function deviceInitialization(wake = false) {
	Razer.detectDeviceEndpoint();
	hid.setEndpoint(
		Razer.Config.deviceEndpoint[`interface`],
		Razer.Config.deviceEndpoint[`usage`],
		Razer.Config.deviceEndpoint[`usage_page`],
	);

	Razer.getDeviceTransactionID();
	Razer.detectSupportedFeatures();
	Razer.setDeviceProperties();
	Razer.setDeviceMacroProperties();
	Razer.setNumberOfLEDs(Razer.getDeviceLEDPositions().length);
	Razer.setSoftwareLightingMode();
}

function getDeviceBatteryStatus() {
	if (Date.now() - savedPollTimer < PollModeInternal && !Razer.Config.deviceSleepStatus) {
		return;
	}

	savedPollTimer = Date.now();

	if (Razer.Config.SupportedFeatures.BatterySupport) {
		const battstatus = Razer.getDeviceChargingStatus();
		const battlevel = Razer.getDeviceBatteryLevel();

		if (battlevel !== -1) {
			battery.setBatteryState(battstatus);
			battery.setBatteryLevel(battlevel);
		}
	}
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
		deviceInitialization(true);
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
	} else {
		host.addFeature('mouse');
	}
}

function processInputs(Added?: any, Removed?: any) {
	for (let values = 0; values < Added.length; values++) {
		const input = Added.pop();

		if (Razer.getDeviceType() === 'Keyboard') {
			processKeyboardInputs(input);
		} else {
			processMouseInputs(input);
		}
	}

	for (let values = 0; values < Removed.length; values++) {
		const input = Removed.pop();

		if (Razer.getDeviceType() === 'Keyboard') {
			processKeyboardInputs(input, true);
		} else {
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
			DpiHandler.SetSniperMode(false);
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
			DpiHandler.increment();
			break;
		case 0x21:
			log('DPI Down');
			DpiHandler.decrement();
			break;

		case 0x51:
			log('DPI Clutch Hit.');
			DpiHandler.SetSniperMode(true);
			break;
		case 0x52:
			log('DPI Cycle Hit.');
			DpiHandler.increment();
			break;
		default:
			const eventData = { buttonCode: 0, released: false, name: Razer.getInputDict()[input] };
			log(Razer.getInputDict()[input] + ' hit.');
			mouse.sendEvent(eventData, 'Button Press');
	}
}

function grabLighting(overrideColor?: any) {
	const RGBData: any[] = [];
	const vLedPositions = Razer.getDeviceLEDPositions();
	const vKeys = Razer.getDeviceLEDIndexes();

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		let col;
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];

		if (overrideColor) {
			col = hexToRgb(overrideColor);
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

	do {
		const ledsToSend = 23;

		Razer.setKeyboardDeviceColor(ledsToSend, RGBData.splice(0, ledsToSend * 3), packetCount);
		packetCount++;
	} while (packetCount < 8);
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
			0x24: 'M5',
		};

		this.PIDLibrary = {
			0x0271: 'Blackwidow V3 Mini',
			0x0258: 'Blackwidow V3 Mini',
			0x028d: 'Blackwidow V4 Pro',
		};

		this.LEDLibrary = {
			'Abyssus Essential': {
				size: [10, 10],
				vLedNames: ['ScrollWheel', 'Logo', 'SideBarLeft1'],
				vLedPositions: [
					[5, 0],
					[7, 5],
					[0, 1],
				],
				maxDPI: 12400,
			},
			'Basilisk Essential': {
				size: [3, 3],
				vLedNames: ['Logo'],
				vLedPositions: [[1, 0]],
				maxDPI: 6400,
			},
			'Basilisk Ultimate': {
				size: [7, 13],
				vLedNames: [
					'ScrollWheel',
					'Logo',
					'SideBar1',
					'SideBar2',
					'SideBar3',
					'SideBar4',
					'SideBar5',
					'SideBar6',
					'SideBar7',
					'SideBar8',
					'SideBar9',
					'SideBar10',
					'SideBar11',
				],
				vLedPositions: [
					[3, 0],
					[3, 11],
					[0, 1],
					[0, 2],
					[0, 3],
					[0, 4],
					[0, 5],
					[0, 6],
					[0, 7],
					[0, 8],
					[0, 9],
					[0, 10],
					[0, 11],
				],
				maxDPI: 20000,
				wireless: true,
			},
			'Basilisk': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo'],
				vLedPositions: [
					[1, 0],
					[1, 2],
				],
				maxDPI: 12400,
			},
			'Basilisk V2': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo'],
				vLedPositions: [
					[1, 0],
					[1, 2],
				],
				maxDPI: 12400,
			},
			'Basilisk V3': {
				size: [7, 8],
				vLedNames: [
					'Logo',
					'Scrollwheel',
					'UnderLeft1',
					'UnderLeft2',
					'UnderLeft3',
					'UnderLeft4',
					'UnderLeft5',
					'UnderRight1',
					'UnderRight2',
					'UnderRight3',
					'UnderRight4',
				],
				vLedPositions: [
					[3, 5],
					[3, 1],
					[1, 1],
					[0, 2],
					[0, 3],
					[0, 4],
					[2, 6],
					[4, 6],
					[5, 3],
					[6, 2],
					[6, 1],
				],
				maxDPI: 26000,
				hyperscrollWheel: true,
			},
			'Basilisk V3 Pro': {
				size: [6, 7],
				vLedNames: [
					'Logo',
					'Scrollwheel',
					'UnderLeft1',
					'UnderLeft2',
					'UnderLeft3',
					'UnderLeft4',
					'UnderLeft5',
					'UnderBottom',
					'UnderRight1',
					'UnderRight2',
					'UnderRight3',
					'UnderRight4',
					'UnderRight5',
				],
				vLedPositions: [
					[3, 4],
					[3, 0],
					[0, 1],
					[0, 2],
					[0, 3],
					[0, 4],
					[1, 5],
					[3, 6],
					[4, 4],
					[5, 3],
					[5, 2],
					[5, 1],
					[5, 0],
				],
				maxDPI: 30000,
				hyperscrollWheel: true,
				wireless: true,
			},
			'Basilisk X Hyperspeed': {
				size: [0, 0],
				vLedNames: [],
				vLedPositions: [],
				maxDPI: 16000,
			},
			'Deathadder Elite': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo', 'Side Panel'],
				vLedPositions: [
					[1, 0],
					[1, 2],
					[0, 1],
				],
				maxDPI: 12400,
			},
			'Deathadder Mini': {
				size: [3, 3],
				vLedNames: ['Logo'],
				vLedPositions: [[1, 2]],
				maxDPI: 12400,
			},
			'Deathadder V2': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo'],
				vLedPositions: [
					[1, 0],
					[1, 2],
				],
				maxDPI: 20000,
			},
			'Deathadder V2 Pro': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo', 'Side Panel'],
				vLedPositions: [
					[1, 0],
					[1, 2],
					[0, 1],
				],
				maxDPI: 20000,
				wireless: true,
			},
			'Deathadder V3 Pro': {
				size: [0, 0],
				vLedNames: [],
				vLedPositions: [],
				maxDPI: 30000,
				wireless: true,
			},
			'Hyperflux Pad': {
				size: [5, 5],
				vLedNames: [
					'Led 1',
					'Led 2',
					'Led 3',
					'Led 4',
					'Led 5',
					'Led 6',
					'Led 7',
					'Led 8',
					'Led 9',
					'Led 10',
					'Led 11',
					'Led 12',
				],

				vLedPositions: [
					[1, 0],
					[2, 0],
					[3, 0],
					[4, 1],
					[4, 2],
					[4, 3],
					[3, 4],
					[2, 4],
					[1, 4],
					[0, 3],
					[0, 2],
					[0, 1],
				],
			},
			'Lancehead': {
				size: [10, 10],
				vLedNames: ['ScrollWheel', 'Logo', 'SideBarLeft1'],
				vLedPositions: [
					[5, 0],
					[7, 5],
					[0, 1],
				],
				maxDPI: 12400,
				wireless: true,
			},
			'Lancehead Tournament Edition': {
				size: [5, 9],
				vLedNames: [
					'ScrollWheel',
					'Logo',
					'Left Side Bar 1',
					'Left Side Bar 2',
					'Left Side Bar 3',
					'Left Side Bar 4',
					'Left Side Bar 5',
					'Left Side Bar 6',
					'Left Side Bar 7',
					'Right Side Bar 1',
					'Right Side Bar 2',
					'Right Side Bar 3',
					'Right Side Bar 4',
					'Right Side Bar 5',
					'Right Side Bar 6',
					'Right Side Bar 7',
				],
				vLedPositions: [
					[2, 0],
					[2, 8],
					[0, 0],
					[0, 1],
					[0, 2],
					[0, 3],
					[0, 4],
					[0, 5],
					[0, 6],
					[4, 0],
					[4, 1],
					[4, 2],
					[4, 3],
					[4, 4],
					[4, 5],
					[4, 6],
				],
				maxDPI: 16000,
			},
			'Mamba Elite': {
				size: [10, 11],
				vLedNames: [
					'ScrollWheel',
					'Logo',
					'SideBarLeft1',
					'SideBarLeft2',
					'SideBarLeft3',
					'SideBarLeft4',
					'SideBarLeft5',
					'SideBarLeft6',
					'SideBarLeft7',
					'SideBarLeft8',
					'SideBarLeft9',
					'SideBarRight1',
					'SideBarRight2',
					'SideBarRight3',
					'SideBarRight4',
					'SideBarRight5',
					'SideBarRight6',
					'SideBarRight7',
					'SideBarRight8',
					'SideBarRight9',
				],
				vLedPositions: [
					[5, 0],
					[5, 8],
					[0, 1],
					[0, 2],
					[0, 3],
					[0, 4],
					[0, 5],
					[0, 7],
					[0, 8],
					[0, 9],
					[0, 10],
					[9, 1],
					[9, 2],
					[9, 3],
					[9, 4],
					[9, 5],
					[9, 7],
					[9, 8],
					[9, 9],
					[9, 10],
				],
				maxDPI: 16000,
			},
			'Mamba': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo'],
				vLedPositions: [
					[1, 0],
					[1, 2],
				],
				maxDPI: 16000,
				wireless: true,
			},
			'Mamba Hyperflux': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo'],
				vLedPositions: [
					[1, 0],
					[1, 2],
				],
				maxDPI: 16000,
				hyperflux: true,
				wireless: true,
			},
			'Mamba Tournament Edition': {
				size: [5, 7],
				vLedNames: [
					'Left Side Bar 1',
					'Left Side Bar 2',
					'Left Side Bar 3',
					'Left Side Bar 4',
					'Left Side Bar 5',
					'Left Side Bar 6',
					'Left Side Bar 7',
					'Right Side Bar 1',
					'Right Side Bar 2',
					'Right Side Bar 3',
					'Right Side Bar 4',
					'Right Side Bar 5',
					'Right Side Bar 6',
					'Right Side Bar 7',
					'Logo',
					'ScrollWheel',
				],
				vLedPositions: [
					[0, 0],
					[0, 1],
					[0, 2],
					[0, 3],
					[0, 4],
					[0, 5],
					[0, 6],
					[4, 0],
					[4, 1],
					[4, 2],
					[4, 3],
					[4, 4],
					[4, 5],
					[4, 6],
					[2, 5],
					[2, 0],
				],
				maxDPI: 16000,
			},
			'Naga Chroma': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo', 'Side Panel'],
				vLedPositions: [
					[0, 0],
					[0, 2],
					[1, 1],
				],
				maxDPI: 18000,
			},
			'Naga Pro': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo', 'Side Panel'],
				vLedPositions: [
					[1, 0],
					[1, 2],
					[0, 1],
				],
				maxDPI: 18000,
				wireless: true,
			},
			'Naga Pro V2': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo', 'Side Panel'],
				vLedPositions: [
					[1, 0],
					[1, 2],
					[0, 1],
				],
				maxDPI: 30000,
				wireless: true,
			},
			'Naga Lefthand': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo', 'Side Panel'],
				vLedPositions: [
					[0, 0],
					[0, 2],
					[1, 1],
				],
				maxDPI: 16000,
			},
			'Naga Trinity': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Logo', 'Side Panel'],
				vLedPositions: [
					[0, 0],
					[0, 2],
					[1, 1],
				],
				maxDPI: 12400,
			},
			'Naga X': {
				size: [3, 3],
				vLedNames: ['ScrollWheel', 'Side Panel'],
				vLedPositions: [
					[1, 0],
					[0, 1],
				],
				maxDPI: 18000,
			},
			'Orochi V2': {
				size: [0, 0],
				vLedNames: [],
				vLedPositions: [],
				maxDPI: 18000,
			},
			'Viper 8KHz': {
				size: [2, 2],
				vLedNames: ['Mouse'],
				vLedPositions: [[1, 1]],
				maxDPI: 12400,
			},
			'Viper': {
				size: [2, 2],
				vLedNames: ['Mouse'],
				vLedPositions: [[1, 1]],
				maxDPI: 12400,
			},
			'Viper V2 Pro': {
				size: [0, 0],
				vLedNames: [],
				vLedPositions: [],
				maxDPI: 30000,
			},
			'Viper Mini': {
				size: [2, 2],
				vLedNames: ['Mouse'],
				vLedPositions: [[1, 1]],
				maxDPI: 12400,
			},
			'Viper Ultimate': {
				size: [2, 2],
				vLedNames: ['Mouse'],
				vLedPositions: [[1, 1]],
				maxDPI: 12400,
				wireless: true,
			},

			'Blackwidow V3 Mini': {
				size: [15, 6],
				vKeys: [
					0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31,
					32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 45, 47, 48, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 61, 62,
					63, 64, 65, 66, 70, 74, 75, 76, 77, 78, 79,

					71,
				],

				vLedNames: [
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
				],

				vLedPositions: [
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
				],
				endpoint: { interface: 3, usage: 0x0001, usage_page: 0x000c },
				DeviceType: 'Keyboard',
				ledsToSend: 15,
			},

			'Blackwidow V4 Pro': {
				size: [25, 13],
				vKeys: [
					138, 155, 139, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 154, 140, 24, 25,
					26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 153, 141, 47, 48, 49, 50, 51,
					52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 152, 142, 70, 71, 72, 73, 74, 75, 76, 77,
					78, 79, 80, 81, 82, 84, 88, 89, 90, 151, 143, 93, 94, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 107, 109,
					111, 112, 113, 114, 150, 144, 116, 117, 118, 119, 123, 127, 128, 129, 130, 131, 132, 133, 135, 136, 149, 145,
					148, 146, 147, 161, 180, 162, 179, 163, 178, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176,
					177,
				],

				vLedNames: [
					'Underglow Left LED 1',
					'Underglow Right LED 1',
					'Underglow Left LED 2',
					'Volume Wheel',
					'Esc',
					'F1',
					'F2',
					'F3',
					'F4',
					'F5',
					'F6',
					'F7',
					'F8',
					'F9',
					'F10',
					'F11',
					'F12',
					'Print Screen',
					'Scroll Lock',
					'Pause Break',
					'Rewind',
					'Pause',
					'Skip',
					'Mute',
					'Underglow Right LED 2',
					'Underglow Left LED 3',
					'M5',
					'`',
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
					'-',
					'+',
					'Backspace',
					'Insert',
					'Home',
					'Page Up',
					'NumLock',
					'Num /',
					'Num *',
					'Num -',
					'Underglow Right LED 3',
					'Underglow Left LED 4',
					'M4',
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
					'Del',
					'End',
					'Page Down',
					'Num 7',
					'Num 8',
					'Num 9',
					'Num +',
					'Underglow Right LED 4',
					'Underglow Left LED 5',
					'M3',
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
					'Num 4',
					'Num 5',
					'Num 6',
					'Underglow Right LED 5',
					'Underglow Left LED 6',
					'M2',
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
					'Num 1',
					'Num 2',
					'Num 3',
					'Num Enter',
					'Underglow Right LED 6',
					'Underglow Left LED 7',
					'M1',
					'Left Ctrl',
					'Left Win',
					'Left Alt',
					'Space',
					'Right Alt',
					'Fn',
					'Menu',
					'Right Ctrl',
					'Left Arrow',
					'Down Arrow',
					'Right Arrow',
					'Num 0',
					'Num .',
					'Underglow Right LED 7',
					'Underglow Left LED 8',
					'Underglow Right LED 8',
					'Underglow Left LED 9',
					'Underglow Right LED 9',
					'Underglow Left LED 10',
					'Underglow Right LED 10',
					'Underglow Left LED 11',
					'Underglow Right LED 11',
					'Underglow Left LED 12',
					'Underglow Right LED 12',
					'Underglow Left LED 13',
					'Underglow Bottom 1',
					'Underglow Bottom 2',
					'Underglow Bottom 3',
					'Underglow Bottom 4',
					'Underglow Bottom 5',
					'Underglow Bottom 6',
					'Underglow Bottom 7',
					'Underglow Bottom 8',
					'Underglow Bottom 9',
					'Underglow Bottom 10',
					'Underglow Bottom 11',
					'Underglow Bottom 12',
					'Underglow Right LED 13',
				],

				vLedPositions: [
					[0, 0],
					[24, 0],
					[0, 1],
					[1, 1],
					[2, 1],
					[4, 1],
					[5, 1],
					[6, 1],
					[7, 1],
					[9, 1],
					[10, 1],
					[11, 1],
					[12, 1],
					[13, 1],
					[14, 1],
					[15, 1],
					[16, 1],
					[17, 1],
					[18, 1],
					[19, 1],
					[20, 1],
					[21, 1],
					[22, 1],
					[23, 1],
					[24, 1],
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
					[13, 2],
					[14, 2],
					[15, 2],
					[17, 2],
					[18, 2],
					[19, 2],
					[20, 2],
					[21, 2],
					[22, 2],
					[23, 2],
					[24, 2],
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
					[14, 3],
					[15, 3],
					[17, 3],
					[18, 3],
					[19, 3],
					[20, 3],
					[21, 3],
					[22, 3],
					[23, 3],
					[24, 3],
					[0, 4],
					[1, 4],
					[2, 4],
					[3, 4],
					[4, 4],
					[5, 4],
					[6, 4],
					[7, 4],
					[8, 4],
					[9, 4],
					[10, 4],
					[11, 4],
					[12, 4],
					[13, 4],
					[14, 4],
					[20, 4],
					[21, 4],
					[22, 4],
					[24, 4],
					[0, 5],
					[1, 5],
					[2, 5],
					[4, 5],
					[5, 5],
					[6, 5],
					[7, 5],
					[8, 5],
					[9, 5],
					[10, 5],
					[11, 5],
					[12, 5],
					[13, 5],
					[14, 5],
					[18, 5],
					[20, 5],
					[21, 5],
					[22, 5],
					[23, 5],
					[24, 5],
					[0, 6],
					[1, 6],
					[2, 6],
					[3, 6],
					[4, 6],
					[9, 6],
					[13, 6],
					[14, 6],
					[15, 6],
					[16, 6],
					[17, 6],
					[18, 6],
					[19, 6],
					[20, 6],
					[22, 6],
					[24, 6],
					[0, 7],
					[24, 7],
					[0, 8],
					[24, 8],
					[0, 9],
					[24, 9],
					[0, 10],
					[24, 10],
					[0, 11],
					[24, 11],
					[0, 12],
					[1, 12],
					[3, 12],
					[5, 12],
					[7, 12],
					[9, 12],
					[11, 12],
					[13, 12],
					[15, 12],
					[17, 12],
					[19, 12],
					[21, 12],
					[23, 12],
					[24, 12],
				],
				endpoint: { interface: 3, usage: 0x0000, usage_page: 0x0001 },
				DeviceType: 'Keyboard',
				ledsToSend: 23,
			},
		};
	}
}

const razerDeviceLibrary = new deviceLibrary();

export class RazerProtocol {
	[key: string]: any;
	static [key: string]: any;
	constructor() {
		this.DeviceModes = Object.freeze({
			'Hardware Mode': 0x00,
			'Factory Mode': 0x02,
			'Software Mode': 0x03,
			0x00: 'Hardware Mode',
			0x02: 'Factory Mode',
			0x03: 'Software Mode',
		});

		this.DeviceResponses = Object.freeze({
			0x01: 'Device Busy',
			0x02: 'Command Success',
			0x03: 'Command Failure',
			0x04: 'Command Time Out',
			0x05: 'Command Not Supported',
		});

		this.LEDIDs = Object.freeze({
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
		});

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

			DeviceInitialized: false,

			requiresApplyPacket: false,

			supportsModernMatrix: false,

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

	getDeviceInitializationStatus() {
		return this.Config.DeviceInitialized;
	}
	setDeviceInitializationStatus(initStatus?: any) {
		this.Config.DeviceInitialized = initStatus;
	}

	getDeviceProductId() {
		return this.Config.DeviceProductId;
	}
	setDeviceProductId(productId?: any) {
		this.Config.DeviceProductId = productId;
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

	getRequiresApplyPacket() {
		return this.Config.requiresApplyPacket;
	}
	setRequiresApplyPacket(requiresApplyPacket?: any) {
		this.Config.requiresApplyPacket = requiresApplyPacket;
	}

	getHyperFlux() {
		return this.Config.SupportedFeatures.Hyperflux;
	}
	setHyperFlux(HyperFlux?: any) {
		this.Config.SupportedFeatures.Hyperflux = HyperFlux;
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

	getSupportsModernMatrix() {
		return this.Config.supportsModernMatrix;
	}
	setSupportsModernMatrix(supportsModernMatrix?: any) {
		this.Config.supportsModernMatrix = supportsModernMatrix;
	}

	getNumberOfLEDs() {
		return this.Config.NumberOfLEDs;
	}

	setNumberOfLEDs(NumberOfLEDs?: any) {
		this.Config.NumberOfLEDs = NumberOfLEDs;
	}

	setDeviceProperties() {
		const layout = razerDeviceLibrary.LEDLibrary[razerDeviceLibrary.PIDLibrary[hid.productId()]];

		if (layout) {
			log('Valid Library Config found.');
			host.setName('Razer ' + razerDeviceLibrary.PIDLibrary[hid.productId()]);
			host.setSize(layout.size);

			this.setDeviceLEDNames(layout.vLedNames);
			this.setDeviceLEDPositions(layout.vLedPositions);
			this.setDeviceProductId(hid.productId());

			if (layout.vKeys) {
				this.setDeviceLEDIndexes(layout.vKeys);
			}

			if (layout.DeviceType) {
				this.setDeviceType(layout.DeviceType);
			}

			if (layout.maxDPI) {
				log(`Max DPI: ${layout.maxDPI}`);
				RazerMouse.setMaxDPI(layout.maxDPI);
			}

			if (layout.hasSniperButton) {
				log('Device has Sniper Button.');
				RazerMouse.setHasSniperButton(layout.hasSniperButton);
			}

			if (layout.requiresApplyPacket) {
				log('Device Requires Apply Packet');
				this.setRequiresApplyPacket(layout.requiresApplyPacket);
			}
		} else {
			log('No Valid Library Config found.');
		}

		leds.setControllable(this.getDeviceLEDNames(), this.getDeviceLEDPositions());
		this.getDeviceLEDZones();

		if (layout.hyperflux) {
			this.setHyperFluxProperties();
		}
	}
	setDeviceMacroProperties() {
		if (this.getDeviceType() === 'Keyboard') {
			this.setInputDict(razerDeviceLibrary.keyboardInputDict);
		} else {
			this.setInputDict(razerDeviceLibrary.mouseInputDict);
		}
	}
	setHyperFluxProperties() {
		log('Device has a Hyperflux Pad!');
		this.setHyperFlux(true);

		const hyperflux = razerDeviceLibrary.LEDLibrary['Hyperflux Pad'];

		subdevices.create('Hyperflux');

		subdevices.setName('Hyperflux', `Hyperflux Mousepad`);

		if (hyperflux.size[0] !== undefined && hyperflux.size[1] !== undefined) {
			subdevices.setSize('Hyperflux', hyperflux.size[0], hyperflux.size[1]);
		}

		subdevices.setLeds('Hyperflux', hyperflux.vLedNames, hyperflux.vLedPositions);
	}

	detectSupportedFeatures() {
		const BatterySupport = this.getDeviceBatteryLevel();

		if (BatterySupport !== -1) {
			this.Config.SupportedFeatures.BatterySupport = true;
			host.addFeature('battery');
		}
		const DPIStageSupport = RazerMouse.getDeviceDPIStages();

		if (DPIStageSupport !== -1) {
			this.Config.SupportedFeatures.DPIStageSupport = true;
		}
		const PollingRateSupport = this.getDevicePollingRate();

		if (PollingRateSupport !== -1) {
			this.Config.SupportedFeatures.PollingRateSupport = true;
		}
		const FirmwareVersionSupport = this.getDeviceFirmwareVersion();

		if (FirmwareVersionSupport !== -1) {
			this.Config.SupportedFeatures.FirmwareVersionSupport = true;
		}
		const SerialNumberSupport = this.getDeviceSerial();

		if (SerialNumberSupport !== -1) {
			this.Config.SupportedFeatures.SerialNumberSupport = true;
		}
		const DeviceModeSupport = this.getDeviceMode();

		if (DeviceModeSupport !== -1) {
			this.Config.SupportedFeatures.DeviceModeSupport = true;
		}
		const HyperspeedSupport = this.getCurrentlyConnectedDongles();

		if (HyperspeedSupport !== -1) {
			this.Config.SupportedFeatures.HyperspeedSupport = true;
		}
		const ScrollAccelerationSupport = RazerMouse.getDeviceScrollAccel();

		if (ScrollAccelerationSupport !== -1) {
			this.Config.SupportedFeatures.ScrollAccelerationSupport = true;
		}
		const ScrollModeSupport = RazerMouse.getDeviceScrollMode();

		if (ScrollModeSupport !== -1) {
			this.Config.SupportedFeatures.ScrollModeSupport = true;
		}
		const SmartReelSupport = RazerMouse.getDeviceSmartReel();

		if (SmartReelSupport !== -1) {
			this.Config.SupportedFeatures.SmartReelSupport = true;
		}
		const IdleTimeoutSupport = this.getDeviceIdleTimeout();

		if (IdleTimeoutSupport !== -1) {
			this.Config.SupportedFeatures.IdleTimeoutSupport = true;
		}

		const lowBatteryPercentageSupport = this.getDeviceLowPowerPercentage();

		if (lowBatteryPercentageSupport !== -1) {
			this.Config.SupportedFeatures.LowPowerPercentage = true;
		}
	}

	detectDeviceEndpoint() {
		const deviceEndpoints = hid.endpoints();
		const devicePID = hid.productId();

		const layout = razerDeviceLibrary.LEDLibrary[razerDeviceLibrary.PIDLibrary[hid.productId()]];

		for (let endpoints = 0; endpoints < deviceEndpoints.length; endpoints++) {
			const endpoint = deviceEndpoints[endpoints];

			if (endpoint) {
				if (layout.endpoint) {
					this.Config.deviceEndpoint[`interface`] = layout.endpoint[`interface`];
					this.Config.deviceEndpoint[`usage`] = layout.endpoint[`usage`];
					this.Config.deviceEndpoint[`usage_page`] = layout.endpoint[`usage_page`];

					return;
				}

				if (endpoint[`interface`] === 3 && devicePID === 0x0099) {
					this.Config.deviceEndpoint[`interface`] = endpoint[`interface`];
					this.Config.deviceEndpoint[`usage`] = endpoint[`usage`];
					this.Config.deviceEndpoint[`usage_page`] = endpoint[`usage_page`];
					log('Basilisk V3 Found.');
				}
			}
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
		let loops = 0;

		do {
			for (let testTransactionID = 0x00; testTransactionID < possibleTransactionIDs.length; testTransactionID++) {
				const TransactionID = possibleTransactionIDs[testTransactionID];
				const packet = [0x02, 0x00, 0x82];

				const [returnPacket, errorCode] = this.ConfigPacketSend(packet, TransactionID);

				if (errorCode !== 2) {
					log('Error fetching Device Charging Status. Error Code: ' + this.DeviceResponses[errorCode], {
						toFile: true,
					});
				}

				const Serialpacket = returnPacket.slice(8, 23);

				if (Serialpacket.every((item) => item !== 0)) {
					const SerialString = String.fromCharCode(...Serialpacket);

					devicesFound = this.checkDeviceTransactionID(TransactionID, SerialString, devicesFound);
					this.ConfigPacketRead(TransactionID);
				}

				if (devicesFound !== 0) {
					this.setDeviceInitializationStatus(true);
				}

				hid.pause(400);
			}

			loops++;
		} while (devicesFound === 0 && loops < 5);
	}

	checkDeviceTransactionID(TransactionID?: any, SerialString?: any, devicesFound?: any) {
		log(`Serial String ${SerialString}`);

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
			this.Config.SupportedFeatures.HyperspeedSupport = true;
			this.Config.AdditionalDeviceTransactionIDs.push(TransactionID);
			log('Valid Serial Returned:' + SerialString);
			this.Config.AdditionalDeviceSerialNumbers.push(SerialString);
			this.Config.LastSerial = SerialString;
		}

		return devicesFound;
	}

	getDeviceChargingStatus() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x02, 0x07, 0x84]);

		if (errorCode !== 2) {
			log('Error fetching Device Charging Status. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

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

		return -1;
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

		return -1;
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

			return -1;
		}

		if (returnPacket !== undefined) {
			const Serialpacket = returnPacket.slice(8, 23);
			const SerialString = String.fromCharCode(...Serialpacket);

			log('Device Serial: ' + SerialString);

			return SerialString;
		}

		return -1;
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

			return -1;
		}

		if (returnPacket !== undefined) {
			const FirmwareByte1 = returnPacket[8];
			const FirmwareByte2 = returnPacket[9];
			log('Firmware Version: ' + FirmwareByte1 + '.' + FirmwareByte2);

			return [FirmwareByte1, FirmwareByte2];
		}

		return -1;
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
			log('Device uses Modern Protocol for Lighting.', { toFile: true });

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

			return -1;
		}

		if (returnPacket[8] !== undefined) {
			const deviceMode = returnPacket[8];
			log('Current Device Mode: ' + this.DeviceModes[deviceMode]);

			return deviceMode;
		}

		return -1;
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

			return -1;
		}

		if (returnPacket[8] !== undefined) {
			const lowPowerPercentage = Math.ceil((returnPacket[8] * 100) / 255);
			log(`Low Battery Mode Percentage: ${lowPowerPercentage}%`);

			return lowPowerPercentage;
		}

		return -1;
	}

	setDeviceLowPowerPercentage(lowPowerPercentage?: any, retryAttempts = 5) {
		let errorCode: any = 0;
		let attempts = 0;

		do {
			const returnValues = this.ConfigPacketSend([0x01, 0x07, 0x01, Math.floor((lowPowerPercentage * 255) / 100)]);
			errorCode = returnValues[1];

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error setting Device Low Power Percentage. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			return -1;
		}

		return 0;
	}

	getDevicePollingRate() {
		let pollingRate;
		const [returnPacket, errorCode] = Razer.ConfigPacketSend([0x01, 0x00, 0x85]);

		if (errorCode !== 2) {
			log('Error fetching Current Device Polling Rate. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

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
				return -1;
			}

			return -1;
		}

		if (secondaryreturnPacket[9] !== 0 && secondaryreturnPacket[9] !== undefined) {
			pollingRate = secondaryreturnPacket[9];
			log('Polling Rate: ' + 8000 / pollingRate + 'Hz', { toFile: true });
			this.Config.HighPollingRateSupport = true;

			return pollingRate;
		}

		return -1;
	}

	setDevicePollingRate(pollingRate?: any) {
		if (this.Config.HighPollingRateSupport) {
			return this.setDeviceHighPollingRate(pollingRate);
		}

		return this.setDeviceStandardPollingRate(pollingRate);
	}

	setDeviceStandardPollingRate(pollingRate?: any) {
		const returnValues = this.ConfigPacketSend([0x01, 0x00, 0x05, 1000 / pollingRate]);
		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error fetching Current Device Polling Rate. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			return -1;
		}

		return 0;
	}

	setDeviceHighPollingRate(pollingRate?: any) {
		const returnValues = this.ConfigPacketSend([0x02, 0x00, 0x40, 0x00, 8000 / pollingRate]);
		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error fetching Current Device Polling Rate. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			return -1;
		}
		const secondaryReturnValues = this.ConfigPacketSend([0x02, 0x00, 0x40, 0x01, 8000 / pollingRate]);
		const secondaryErrorCode = secondaryReturnValues[1];

		if (secondaryErrorCode !== 2) {
			log('Error fetching Current Device Polling Rate. Error Code: ' + secondaryErrorCode, { toFile: true });

			if (secondaryErrorCode === 1) {
				return -1;
			}

			return -1;
		}

		return 0;
	}

	getDeviceIdleTimeout() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x02, 0x07, 0x83]);

		if (errorCode !== 2) {
			log('Error fetching Current Device Idle Timeout Setting. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			return -1;
		}

		if (returnPacket[8] !== undefined && returnPacket[9] !== undefined) {
			const idleTimeout = readInt16BigEndian([returnPacket[8], returnPacket[9]]);
			log(`Current Device Idle Timeout: ${idleTimeout / 60} Minutes.`);

			return idleTimeout;
		}

		return -1;
	}

	setDeviceIdleTimeout(timeout?: any) {
		const returnValues = this.ConfigPacketSend([0x02, 0x07, 0x03, ((timeout * 60) >> 8) & 0xff, (timeout * 60) & 0xff]);
		hid.pause(10);

		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Current Device Idle Timeout Setting. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

			return -1;
		}

		return 0;
	}

	setSoftwareLightingMode() {
		const ModernMatrix = this.getModernMatrixEffect();

		if (ModernMatrix > -1) {
			this.setSupportsModernMatrix(true);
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

			return -1;
		}

		return 0;
	}

	getModernMatrixEffect() {
		const returnValues = this.ConfigPacketSend([0x06, 0x0f, 0x82, 0x00]);

		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error fetching Modern Matrix Effect. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			return -1;
		}

		return 0;
	}

	setModernMatrixEffect(data?: any) {
		const returnValues = this.ConfigPacketSend([0x06, 0x0f, 0x02].concat(data));

		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Modern Matrix Effect. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			return -1;
		}

		return 0;
	}

	setModernSoftwareLightingMode() {
		return this.setModernMatrixEffect([0x00, 0x00, 0x08, 0x00, 0x01]);
	}

	getChargingDockBrightness() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x01, 0x07, 0x82]);

		if (errorCode !== 2) {
			log('Error fetching Charging Dock Brightness. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

			return -1;
		}

		if (returnPacket[10] !== undefined && returnPacket[10] > -1) {
			const dockBrightness = returnPacket[10];
			log('Dock Brightness: ' + dockBrightness, { toFile: true });

			return dockBrightness;
		}

		return -1;
	}

	setChargingDockBrightness(brightness?: any) {
		const returnValues = this.ConfigPacketSend([0x01, 0x07, 0x02, brightness]);
		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Charging Dock Brightness. Error Code: ' + this.DeviceResponses[errorCode], { toFile: true });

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

				return -1;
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

		return -1;
	}

	getNumberOfPairedDongles() {
		const [returnPacket, errorCode] = this.ConfigPacketSend([0x04, 0x00, 0x87], 0x88);

		if (errorCode !== 2) {
			log('Error fetching number of devices current paired to dongle. Error Code: ' + this.DeviceResponses[errorCode], {
				toFile: true,
			});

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

		return -1;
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

	setDeviceSoftwareDPI(dpi?: any) {
		const returnValues = Razer.ConfigPacketSend([0x07, 0x04, 0x05, 0x00, dpi >> 8, dpi & 0xff, dpi >> 8, dpi & 0xff]);
		hid.pause(10);

		const errorCode: any = returnValues[1];

		if (errorCode !== 2) {
			log('Error setting Device Software DPI. Error Code: ' + Razer.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		hid.pause(10);

		const currentStage = DpiHandler.getCurrentStage();
		const maxDPIStage = DpiHandler.getMaxStage();
		this.setDeviceDPI(currentStage, maxDPIStage);

		return 0;
	}

	setDeviceDPIToHardware(retryAttempts = 5) {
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
			const currentStage = returnPacket[9];
			const numberOfStages = returnPacket[10];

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

			const packet = [0x26, 0x04, 0x06, 0x00, currentStage, numberOfStages, 0x00];

			packet[7] = dpi1X >> 8;
			packet[8] = dpi1X & 0xff;
			packet[9] = dpi1Y >> 8;
			packet[10] = dpi1Y & 0xff;
			packet[13] = 0x01;
			packet[14] = dpi2X >> 8;
			packet[15] = dpi2X & 0xff;
			packet[16] = dpi2Y >> 8;
			packet[17] = dpi2Y & 0xff;
			packet[20] = 0x02;
			packet[21] = dpi3X >> 8;
			packet[22] = dpi3X & 0xff;
			packet[23] = dpi3Y >> 8;
			packet[24] = dpi3Y & 0xff;
			packet[27] = 0x03;
			packet[28] = dpi4X >> 8;
			packet[29] = dpi4X & 0xff;
			packet[30] = dpi4Y >> 8;
			packet[31] = dpi4Y & 0xff;
			packet[34] = 0x04;
			packet[35] = dpi5X >> 8;
			packet[36] = dpi5X & 0xff;
			packet[37] = dpi5Y >> 8;
			packet[38] = dpi5Y & 0xff;

			let errorCode: any = 0;
			let attempts = 0;

			do {
				const returnValues = Razer.ConfigPacketSend(packet);
				errorCode = returnValues[1];

				if (errorCode !== 2) {
					hid.pause(10);
					attempts++;
				}
			} while (errorCode !== 2 && attempts < retryAttempts);

			if (errorCode !== 2) {
				log('Error setting Onboard Device DPI Stages. Error Code: ' + Razer.DeviceResponses[errorCode], {
					toFile: true,
				});

				if (errorCode === 1) {
					return -2;
				}

				return -1;
			}

			hid.pause(10);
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

	setDeviceDPI(stage?: any, dpiStages?: any, retryAttempts = 5) {
		const packet = [0x26, 0x04, 0x06, 0x00, stage, dpiStages, 0x00];

		packet[7] = dpi1 >> 8;
		packet[8] = dpi1 & 0xff;
		packet[9] = dpi1 >> 8;
		packet[10] = dpi1 & 0xff;
		packet[13] = 0x01;
		packet[14] = dpi2 >> 8;
		packet[15] = dpi2 & 0xff;
		packet[16] = dpi2 >> 8;
		packet[17] = dpi2 & 0xff;
		packet[20] = 0x02;
		packet[21] = dpi3 >> 8;
		packet[22] = dpi3 & 0xff;
		packet[23] = dpi3 >> 8;
		packet[24] = dpi3 & 0xff;
		packet[27] = 0x03;
		packet[28] = dpi4 >> 8;
		packet[29] = dpi4 & 0xff;
		packet[30] = dpi4 >> 8;
		packet[31] = dpi4 & 0xff;
		packet[34] = 0x04;
		packet[35] = dpi5 >> 8;
		packet[36] = dpi5 & 0xff;
		packet[37] = dpi5 >> 8;
		packet[38] = dpi5 & 0xff;

		let errorCode: any = 0;
		let attempts = 0;

		do {
			const returnValues = Razer.ConfigPacketSend(packet);
			errorCode = returnValues[1];

			if (errorCode !== 2) {
				hid.pause(10);
				attempts++;
			}
		} while (errorCode !== 2 && attempts < retryAttempts);

		if (errorCode !== 2) {
			log('Error setting Onboard Device DPI Stages. Error Code: ' + Razer.DeviceResponses[errorCode], { toFile: true });

			if (errorCode === 1) {
				return -2;
			}

			return -1;
		}

		hid.pause(10);

		return 0;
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
		Razer.StandardPacketSend(
			[NumberOfLEDs * 3 + 5, 0x0f, 0x03, hyperflux ? 1 : 0, 0x00, 0x00, 0x00, NumberOfLEDs - 1].concat(RGBData),
		);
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

class DPIManager {
	[key: string]: any;
	static [key: string]: any;
	constructor(DPIConfig?: any) {
		this.currentStage = 1;
		this.sniperStage = 6;

		this.DPISetCallback = function () {
			log('No Set DPI Callback given. DPI Handler cannot function!');
		};

		if (DPIConfig.hasOwnProperty('callback')) {
			this.DPISetCallback = DPIConfig.callback;
		}

		this.sniperMode = false;
		this.enableDpiControl = false;
		this.maxDPIStage = 5;
		this.dpiRollover = false;
		this.dpiStageValues = {};

		if (DPIConfig.hasOwnProperty('callback')) {
			this.dpiStageValues = DPIConfig.stages;
		} else {
			log('No Set DPI Callback given. DPI Handler cannot function!');
		}
	}
	getCurrentStage() {
		return this.currentStage;
	}
	getMaxStage() {
		return this.maxDPIStage;
	}

	setEnableControl(EnableDpiControl?: any) {
		this.enableDpiControl = EnableDpiControl;
	}

	getDpiValue(stage?: any) {
		log('Current DPI Stage: ' + stage);
		log('Current DPI: ' + this.dpiStageValues[stage]());

		return this.dpiStageValues[stage]();
	}

	setDpi() {
		if (!this.enableDpiControl) {
			return;
		}

		if (this.sniperMode) {
			this.DPISetCallback(this.getDpiValue(6));
		} else {
			this.DPISetCallback(this.getDpiValue(this.currentStage));
		}
	}

	increment() {
		this.setStage(this.currentStage + 1);
	}

	decrement() {
		this.setStage(this.currentStage - 1);
	}

	setStage(stage?: any) {
		if (stage > this.maxDPIStage) {
			this.currentStage = this.dpiRollover ? 1 : this.maxDPIStage;
		} else if (stage < 1) {
			this.currentStage = this.dpiRollover ? this.maxDPIStage : 1;
		} else {
			this.currentStage = stage;
		}

		this.setDpi();
	}

	DPIStageUpdated(stage?: any) {
		if (stage === this.currentStage) {
			this.setDpi();
		}
	}

	SetSniperMode(sniperMode?: any) {
		this.sniperMode = sniperMode;
		log('Sniper Mode: ' + sniperMode);
		this.setDpi();
	}
}

const DPIConfig = {
	stages: {
		1: function () {
			return dpi1;
		},
		2: function () {
			return dpi2;
		},
		3: function () {
			return dpi3;
		},
		4: function () {
			return dpi4;
		},
		5: function () {
			return dpi5;
		},
		6: function () {
			return dpi6;
		},
	},
	callback: function (dpi?: any) {
		return RazerMouse.setDeviceSoftwareDPI(dpi);
	},
};

const DpiHandler = new DPIManager(DPIConfig);

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 0 ||
		endpoint.interface === 1 ||
		endpoint.interface === 2 ||
		endpoint.interface === 3 ||
		endpoint.interface === 4
	);
}
