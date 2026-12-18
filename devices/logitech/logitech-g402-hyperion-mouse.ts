export const manifest: Manifest = {
	id: 'logitech/logitech-g402-hyperion-mouse',
	name: 'Logitech G402 Hyperion',
	vendor: 'logitech',
	kind: 'mouse',
	usb: [{ vid: 0x046d, pid: 0xc07e }],
	grid: [3, 3],
	conflicts: [],
	controls: [
		{
			property: 'DpiControl',
			group: 'mouse',
			label: 'Enable Dpi Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI',
			step: '50',
			type: 'number',
			min: '200',
			max: '4000',
			default: '800',
		},
	],
};

declare let DpiControl: any;
declare let dpi1: any;

let savedDpi1;
export function deviceMessages() {
	return [
		{
			property: 'Brightness Control Only',
			message: 'Brightness Control Only',
			tooltip: 'This device lacks ARGB leds, but brightness control is retained',
		},
	];
}
export function init(): void {
	hid.setEndpoint(1, 0x0001, 0xff00);

	const packet: any[] = [];
	packet[0x00] = 0x10;
	packet[0x01] = 0xff;
	packet[0x02] = 0x05;
	packet[0x03] = 0x3c;
	packet[0x04] = 0x01;
	hid.write(packet, 7);

	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
	}

	hid.setEndpoint(1, 0x0002, 0xff00);
}

export function render(): void {
	if (savedDpi1 != dpi1 && DpiControl) {
		setDpi(dpi1);
		setDpi(dpi1);
	}
}

export function shutdown() {}

export function onBrightnessChanged() {
	sendZone();
	log(`Brightness is now set to: ${leds.brightness()}`);
}

function sendZone() {
	hid.setEndpoint(1, 0x0002, 0xff00);

	const packet: any[] = [];
	packet[0x00] = 0x11;
	packet[0x01] = 0xff;
	packet[0x02] = 0x05;
	packet[0x03] = 0x5b;
	packet[0x04] = 0x01;
	packet[0x05] = 0x00;
	packet[0x06] = 0x80;
	packet[0x07] = 0x00;
	packet[0x08] = (leds.brightness() / 100) * 255;
	hid.pause(20);
	hid.write(packet, 20);
}

function setDpi(dpi?: any) {
	hid.setEndpoint(1, 0x0001, 0xff00);

	savedDpi1 = dpi1;

	const packet: any[] = [];
	packet[0] = 0x10;
	packet[1] = 0xff;
	packet[2] = 0x0c;
	packet[3] = 0x3a;
	packet[4] = 0x00;
	packet[5] = Math.floor(dpi / 256);
	packet[6] = dpi % 256;
	hid.write(packet, 7);
	hid.read(packet, 7);
	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return (
		(endpoint.interface === 1 && endpoint.usage === 0x0002 && endpoint.usage_page === 0xff00) ||
		(endpoint.interface === 1 && endpoint.usage === 0x0001 && endpoint.usage_page === 0xff00)
	);
}
