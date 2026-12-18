export const manifest: Manifest = {
	id: 'msi/apache-gs63-keyboard',
	name: 'MSI GS63 Keyboard',
	vendor: 'msi',
	kind: 'keyboard',
	usb: [{ vid: 0x1770, pid: 0xff00 }],
	grid: [9, 3],
	conflicts: [],
	controls: [],
};

export function init(): void {}

export function match(endpoint: HidEndpoint) {
	return true;
}

export function shutdown() {
	return 'On Shutdown.';
}

export function render(): void {
	const packet: any[] = [];

	packet[0] = 1;
	packet[1] = 2;
	packet[2] = 64;
	packet[3] = 1;

	const z1 = leds.color(1, 0);
	packet[4] = z1[0];
	packet[5] = z1[1];
	packet[6] = z1[2];
	packet[7] = 236;
	hid.sendReport(packet, 8);

	packet[3] = 2;

	const z2 = leds.color(4, 0);
	packet[4] = z2[0];
	packet[5] = z2[1];
	packet[6] = z2[2];
	hid.sendReport(packet, 8);

	packet[3] = 3;

	const z3 = leds.color(7, 0);
	packet[4] = z3[0];
	packet[5] = z3[1];
	packet[6] = z3[2];
	hid.sendReport(packet, 8);

	packet[3] = 4;
	packet[4] = 0;
	packet[5] = 0;
	packet[6] = 0;

	hid.sendReport(packet, 8);

	packet[3] = 5;
	hid.sendReport(packet, 8);

	packet[3] = 6;
	hid.sendReport(packet, 8);

	packet[3] = 7;
	hid.sendReport(packet, 8);
}
