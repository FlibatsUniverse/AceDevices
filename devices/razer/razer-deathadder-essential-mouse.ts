import { razerCrc } from '../../lib/checksum';

export const manifest: Manifest = {
	id: 'razer/razer-deathadder-essential-mouse',
	name: 'Razer Deathadder Essential',
	vendor: 'razer',
	kind: 'mouse',
	usb: [{ vid: 0x1532, pid: 0x0098 }],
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
			max: '6400',
			default: '800',
		},
	],
};

declare let DpiControl: any;
declare let dpi1: any;

export function init(): void {
	if (DpiControl) {
		setDPIRazer(dpi1);
	}
}

export function render(): void {
	SendPacket();

	if (DpiControl) {
		setDPIRazer(dpi1);
	}
}

export function shutdown() {
	SendPacket(true);
}

export function lacksOnBoardLeds() {
	return true;
}

export function onBrightnessChanged() {
	log(`Brightness is now set to: ${leds.brightness()}`);
}

function SendPacket(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x03;
	packet[7] = 0x0f;
	packet[8] = 0x04;
	packet[9] = 0x01;
	packet[11] = leds.brightness();

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

function setDPIRazer(dpi?: any) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x07;
	packet[7] = 0x04;
	packet[8] = 0x05;
	packet[9] = 0x00;
	packet[10] = Math.floor(dpi / 256);
	packet[11] = dpi % 256;
	packet[12] = Math.floor(dpi / 256);
	packet[13] = dpi % 256;
	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage === 0x0002;
}
