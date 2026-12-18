import { razerCrc } from '../../lib/checksum';

export const manifest: Manifest = {
	id: 'razer/razer-orbweaver-chroma-keypad-broken',
	name: 'Razer Orbweaver Chroma',
	vendor: 'razer',
	kind: 'keyboard',
	usb: [{ vid: 0x1532, pid: 0x0207 }],
	grid: [10, 12],
	conflicts: [],
	controls: [],
};

const vLedNames = ['Keyboard'];

const vLedPositions = [[0, 1]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {}

function SendPacket() {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x3f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x04;
	packet[7] = 0x03;
	packet[8] = 0x0a;
	packet[9] = 0x06;

	const col = leds.color(0, 0);

	packet[10] = col[0];
	packet[11] = col[1];
	packet[12] = col[2];

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

export function render(): void {
	SendPacket();
}

export function shutdown() {}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 2 && endpoint.usage === 0x0002;
}
