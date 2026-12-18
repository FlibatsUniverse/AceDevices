import { hexToRgb } from './color';

const MAINLINE_FIRMWARE = 1;
const VIA_FIRMWARE = 2;
const PROTOCOL_VERSION = '1.0.4';
const PAUSE = 30;

/**
 * The host side of the QMK lighting protocol used by keyboards running the SRGB firmware.
 * Commands go out on the keyboard interface as 32 byte reports, and the keyboard answers on the same interface.
 */
export class QmkLink {
	isVia = false;
	ledCount = 0;

	/**
	 * @param pluginVersion Version of the device module, shown in the log.
	 * @param sendColors Called when the keyboard asks for a fresh frame.
	 */
	constructor(
		private pluginVersion: string,
		private sendColors: () => void,
	) {}

	commandHandler(): void {
		do {
			const response = hid.read([0x00], 32, 10);
			this.processCommands(response);

			if (this.isVia) {
				hid.read([0x00], 32, 10);
			}
		} while (hid.getLastReadSize() > 0);
	}

	processCommands(data: number[]): void {
		switch (data[1]) {
			case 0x21:
				this.returnQmkVersion(data);
				break;
			case 0x22:
				this.returnProtocolVersion(data);
				break;
			case 0x23:
				this.returnUniqueIdentifier(data);
				break;
			case 0x24:
				this.sendColors();
				break;
			case 0x27:
				this.returnTotalLeds(data);
				break;
			case 0x28:
				this.returnFirmwareType(data);
				break;
		}
	}

	requestQmkVersion(): void {
		hid.write([0x00, 0x21], 32);
		hid.pause(PAUSE);
		this.commandHandler();
	}

	returnQmkVersion(data: number[]): void {
		log('QMK Version: ' + data[2] + '.' + data[3] + '.' + data[4]);
		log('QMK SRGB Plugin Version: ' + this.pluginVersion);
		hid.pause(PAUSE);
	}

	requestProtocolVersion(): void {
		hid.write([0x00, 0x22], 32);
		hid.pause(PAUSE);
		this.commandHandler();
	}

	returnProtocolVersion(data: number[]): void {
		const deviceVersion = data[2] + '.' + data[3] + '.' + data[4];
		log(`Protocol Version: ${deviceVersion}`);

		if (PROTOCOL_VERSION !== deviceVersion) {
			host.notify(
				'Unsupported Protocol Version: ',
				`This plugin is intended for Protocol version ${PROTOCOL_VERSION}. This device is version: ${deviceVersion}`,
				1,
				'Documentation',
			);
		}

		hid.pause(PAUSE);
	}

	requestUniqueIdentifier(): void {
		if (hid.write([0x00, 0x23], 32) === -1) {
			host.notify(
				'Unsupported Firmware: ',
				`This device is not running compatible firmware. Click the Open Troubleshooting Docs button to learn more.`,
				1,
				'Documentation',
			);
		}

		hid.pause(PAUSE);
		this.commandHandler();
	}

	returnUniqueIdentifier(data: number[]): void {
		if (!(data[2] === 0 && data[3] === 0 && data[4] === 0)) {
			log('Unique Device Identifier: ' + data[2] + data[3] + data[4]);
		}

		hid.pause(PAUSE);
	}

	requestTotalLeds(): void {
		hid.write([0x00, 0x27], 32);
		hid.pause(PAUSE);
		this.commandHandler();
	}

	returnTotalLeds(data: number[]): void {
		this.ledCount = data[2];
		log('Device Total LED Count: ' + this.ledCount);
		hid.pause(PAUSE);
	}

	requestFirmwareType(): void {
		hid.write([0x00, 0x28], 32);
		hid.pause(PAUSE);
		this.commandHandler();
	}

	returnFirmwareType(data: number[]): void {
		const firmware = data[2];

		if (!(firmware === MAINLINE_FIRMWARE || firmware === VIA_FIRMWARE)) {
			host.notify(
				'Unsupported Firmware: ',
				'Click Show Console, and then click on troubleshooting for your keyboard to find out more.',
				1,
				'Documentation',
			);
		}

		if (firmware === MAINLINE_FIRMWARE) {
			this.isVia = false;
			log('Firmware Type: Mainline');
		}

		if (firmware === VIA_FIRMWARE) {
			this.isVia = true;
			log('Firmware Type: VIA');
		}

		hid.pause(PAUSE);
	}

	effectEnable(): void {
		hid.write([0x00, 0x25], 32);
		hid.pause(PAUSE);
	}

	effectDisable(): void {
		hid.write([0x00, 0x26], 32);
		hid.pause(PAUSE);
	}

	/**
	 * Asks the keyboard for its firmware, protocol version and LED count, then takes over the lighting.
	 */
	start(): void {
		this.requestFirmwareType();
		this.requestQmkVersion();
		this.requestProtocolVersion();
		this.requestUniqueIdentifier();
		this.requestTotalLeds();
		this.effectEnable();
	}
}

/**
 * Sends one frame of colors to the keyboard, nine LEDs per packet.
 * Each key is an LED index on the keyboard, taken from `keys`, and its place on the canvas from `positions`.
 * A color in `override` wins, then one in `forced`, and otherwise the color comes from the canvas.
 */
export function sendQmkColors(keys: number[], positions: number[][], override?: string, forced?: string): void {
	const rgbdata: number[] = [];

	for (let index = 0; index < keys.length; index++) {
		const x = positions[index][0];
		const y = positions[index][1];
		let color: number[];

		if (override) {
			color = hexToRgb(override);
		} else if (forced !== undefined) {
			color = hexToRgb(forced);
		} else {
			color = leds.color(x, y);
		}

		const ledIndex = keys[index] * 3;
		rgbdata[ledIndex] = color[0];
		rgbdata[ledIndex + 1] = color[1];
		rgbdata[ledIndex + 2] = color[2];
	}

	const ledsPerPacket = 9;
	let bytesSent = 0;
	let bytesLeft = rgbdata.length;

	while (bytesLeft > 0) {
		const bytesToSend = Math.min(ledsPerPacket * 3, bytesLeft);
		const chunk = rgbdata.splice(0, bytesToSend);
		hid.write([0x00, 0x24, Math.floor(bytesSent / 3), Math.floor(chunk.length / 3), ...chunk], 33);

		bytesLeft -= bytesToSend;
		bytesSent += bytesToSend;
	}
}
