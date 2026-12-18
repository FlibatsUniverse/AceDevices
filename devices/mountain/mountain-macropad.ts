import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'mountain/mountain-macropad',
	name: 'Mountain Macropad',
	vendor: 'mountain',
	kind: 'keyboard',
	usb: [{ vid: 0x3282, pid: 0x0008 }],
	grid: [6, 2],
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
			default: '009bde',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

const vKeys = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const vKeyNames = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'];

const vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[0, 1],
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[5, 1],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

export function init(): void {
	hid.write([0x00, 0x11], 65);
	hid.write([0x00, 0x14, 0x00, 0x00, 0x00, 0x01, 0x06], 65);
	hid.write(
		[
			0x14, 0x2c, 0x0a, 0x00, 0xff, 0x64, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff,
			0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff,
			0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff,
			0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff,
		],
		64,
	);
	host.addFeature('keyboard');
	macroInputArray.setCallback(macroHandler);
}

export function render(): void {
	sendColors();
	macroEater();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendColors(shutdownColor);
	}
}

function macroEater() {
	do {
		const packet = hid.read([0x00], 50, 0);

		if (packet[1] === 0x01) {
			macroInputArray.update([packet[43], packet[48]]);
		}
	} while (hid.getLastReadSize() > 0);
}

const buttonDict = {
	0: 'M1',
	2: 'M2',
	3: 'M3',
	4: 'M4',
	5: 'M5',
	6: 'M6',
	7: 'M7',
	8: 'M8',
	9: 'M9',
	10: 'M10',
	11: 'M11',
	12: 'M12',
};

function macroHandler(buttonCode?: any, isPressed?: any) {
	const buttonName = buttonDict[buttonCode];

	const eventData = {
		keyCode: 0,
		released: !isPressed,
		key: buttonName,
	};

	log(eventData);
	keyboard.sendEvent(eventData, 'Key Press');
}

function grabColors(overrideColor?: any) {
	const rgbdata: any[] = [];

	for (let iIdx = 0; iIdx < vKeys.length; iIdx++) {
		const iPxX = vKeyPositions[iIdx][0];
		const iPxY = vKeyPositions[iIdx][1];
		let color;

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iLedIdx = vKeys[iIdx] * 3;

		rgbdata[iLedIdx] = color[0];
		rgbdata[iLedIdx + 1] = color[1];
		rgbdata[iLedIdx + 2] = color[2];
	}

	return rgbdata;
}

function sendColors(overrideColor?: any) {
	const rgbdata = grabColors(overrideColor);

	StreamLightingData(rgbdata);
}

function StreamLightingData(RGBData?: any) {
	hid.write([0x00, 0x14, 0x2c, 0x00, 0x01, 0x00, 0x4b, 0x00].concat(RGBData), 65);
}

export class BitArray {
	[key: string]: any;
	static [key: string]: any;
	constructor(length?: any) {
		this.buffer = new ArrayBuffer(length);

		this.bitArray = new Uint8Array(this.buffer);

		this.byteWidth = 8;

		this.callback = (bitIdx, state) => {
			throw new Error('BitArray(): No Callback Available?');
		};
	}

	toArray() {
		return [...this.bitArray];
	}

	get(bitIdx?: any) {
		const byte = this.bitArray[(bitIdx / this.byteWidth) | 0] ?? 0;

		return Boolean(byte & (1 << (bitIdx % this.byteWidth)));
	}

	set(bitIdx?: any) {
		this.bitArray[(bitIdx / this.byteWidth) | 0] |= 1 << (bitIdx % this.byteWidth);
	}

	clear(bitIdx?: any) {
		this.bitArray[(bitIdx / this.byteWidth) | 0] &= ~(1 << (bitIdx % this.byteWidth));
	}

	toggle(bitIdx?: any) {
		this.bitArray[(bitIdx / this.byteWidth) | 0] ^= 1 << (bitIdx % this.byteWidth);
	}

	setState(bitIdx?: any, state?: any) {
		if (state) {
			this.set(bitIdx);
		} else {
			this.clear(bitIdx);
		}
	}

	setCallback(callback?: any) {
		this.callback = callback;
	}

	update(newArray?: any) {
		for (let byteIdx = 0; byteIdx < newArray.length; byteIdx++) {
			const value = newArray[byteIdx] ?? 0;

			if (this.bitArray[byteIdx] === value) {
				continue;
			}

			for (let bit = 0; bit < this.byteWidth; bit++) {
				const isPressed = Boolean(value & (1 << bit));

				const bitIdx = byteIdx * 8 + bit;

				if (isPressed === this.get(bitIdx)) {
					continue;
				}

				this.setState(bitIdx, isPressed);

				this.callback(bitIdx, isPressed);
			}
		}
	}
}

const macroInputArray = new BitArray(2);

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2;
}
