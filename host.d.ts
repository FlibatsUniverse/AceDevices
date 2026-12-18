type Color = [number, number, number];

/**
 * A HID interface of the device, as offered to `match`.
 */
interface HidEndpoint {
	interface: number;
	usage: number;
	usage_page: number;
	collection: number;
}

/**
 * Raw access to the device. Reads and writes go through the endpoint chosen with `setEndpoint`.
 */
declare const hid: {
	write(data: number[], length?: number): number;
	sendReport(data: number[], length?: number): number;
	read(data: number[], length: number, timeout?: number): number[];
	getReport(data: number[], length: number): number[];
	setEndpoint(interfaceId: number, usage: number, usagePage: number, collection?: number): void;
	pause(milliseconds: number): void;
	clearReadBuffer(): void;
	getLastReadSize(): number;
	productId(): number;
	controlTransfer(...args: any[]): any;
	bulkTransfer(...args: any[]): any;
	flush(): void;
	info(): any;
	endpoints(): HidEndpoint[];
};

/**
 * The colors of the device. `color` samples the canvas at a position or for a named LED.
 */
declare const leds: {
	color(...args: any[]): Color;
	colorArray(...args: any[]): Color[];
	channel(name: any): any;
	addChannel(...args: any[]): void;
	removeChannel(...args: any[]): void;
	channelNames(): string[];
	channelPulseColor(...args: any[]): any;
	setControllable(names: string[], positions: number[][]): void;
	setLimit(...args: any[]): void;
	count(): number;
	brightness(): number;
};

/**
 * Strips, fans and headers that hang off the device, each with its own LED layout.
 */
declare const subdevices: {
	create(...args: any[]): void;
	setName(...args: any[]): void;
	setSize(...args: any[]): void;
	setLeds(...args: any[]): void;
	setImage(...args: any[]): void;
	remove(id: string): void;
	color(...args: any[]): any;
};

/**
 * Fan and temperature readings and control, for devices that report them.
 */
declare const fans: {
	disabled(): boolean;
	create(...args: any[]): void;
	remove(id: string): void;
	setRpm(...args: any[]): void;
	normalizedLevel(...args: any[]): number;
	level(...args: any[]): number;
	createSensor(...args: any[]): void;
	setTemperature(...args: any[]): void;
	removeSensor(id: string): void;
};

/**
 * Describes the device to the app and raises notices.
 */
declare const host: {
	setName(name: string): void;
	setSize(size: number[]): void;
	addFeature(name: string): void;
	motherboardName(): string;
	notify(...args: any[]): void;
};

declare function log(...args: any[]): void;

type ControlType = 'color' | 'combobox' | 'boolean' | 'number' | 'textfield' | 'hue';

type DeviceKind =
	| 'keyboard'
	| 'mouse'
	| 'mousepad'
	| 'headset'
	| 'microphone'
	| 'speaker'
	| 'monitor'
	| 'laptop'
	| 'motherboard'
	| 'gpu'
	| 'memory'
	| 'cooler'
	| 'controller'
	| 'other';

interface Control {
	property: string;
	label: string;
	type: ControlType;
	default?: unknown;
	group?: string;
	min?: string;
	max?: string;
	step?: string;
	values?: unknown[];
	tooltip?: string;
	[key: string]: unknown;
}

interface Manifest {
	id: string;
	name: string;
	vendor: string;
	kind: DeviceKind;
	usb: { vid: number; pid: number }[];
	grid: [number, number];
	conflicts: string[];
	controls: Control[];
	steady?: boolean;
	interval?: number;
}

declare let battery: any;
declare let mouse: any;
declare let keyboard: any;
declare let overrideColor: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;
declare let dpi5: any;
declare let dpi6: any;
