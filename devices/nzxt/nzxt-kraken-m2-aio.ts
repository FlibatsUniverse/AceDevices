export const manifest: Manifest = {
	id: 'nzxt/nzxt-kraken-m2-aio',
	name: 'NZXT Kraken M2',
	vendor: 'nzxt',
	kind: 'cooler',
	usb: [{ vid: 0x1e71, pid: 0x1715 }],
	grid: [9, 9],
	conflicts: [],
	controls: [],
};

const vLedNames = ['Led 1', 'Led 2', 'Led 3', 'Led 4', 'Led 5', 'Led 6', 'Led 7', 'Led 8', 'Led 9', 'Logo'];

const vLedPositions = [
	[4, 0],
	[5, 2],
	[7, 3],
	[5, 5],
	[4, 7],
	[3, 5],
	[1, 3],
	[3, 2],
	[4, 1],
	[4, 4],
];

export function init(): void {}

export function shutdown() {
	const packet: any[] = [];

	packet[0] = 0x02;
	packet[1] = 0x4c;
	packet[2] = 0x02;
	packet[3] = 0x00;

	packet[4] = 0x04;
	packet[4] |= 0 << 3;
	packet[4] |= 0 << 5;

	for (let iIdx = 0; iIdx < 9; iIdx++) {
		const iLedIdx = 0x05 + iIdx * 3;
		packet[iLedIdx] = 25;
		packet[iLedIdx + 1] = 25;
		packet[iLedIdx + 2] = 25;
	}

	hid.write(packet, 65);
}

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function render(): void {
	var packet: any[] = [];

	packet[0] = 0x02;
	packet[1] = 0x4c;
	packet[2] = 0x02;
	packet[3] = 0x00;

	packet[4] = 0x04;
	packet[4] |= 0 << 3;
	packet[4] |= 0 << 5;

	for (let iIdx = 0; iIdx < 9; iIdx++) {
		const iLedIdx = 0x05 + iIdx * 3;
		var x = vLedPositions[iIdx][0];
		var y = vLedPositions[iIdx][1];
		var col = leds.color(x, y);
		packet[iLedIdx] = col[0];
		packet[iLedIdx + 1] = col[1];
		packet[iLedIdx + 2] = col[2];
	}

	hid.write(packet, 65);

	var packet: any[] = [];

	packet[0] = 0x02;
	packet[1] = 0x4c;
	packet[2] = 0x01;
	packet[3] = 0x00;

	packet[4] = 0x04;
	packet[4] |= 0 << 3;
	packet[4] |= 0 << 5;

	var x = vLedPositions[9][0];
	var y = vLedPositions[9][1];
	var col = leds.color(x, y);
	packet[5] = col[1];
	packet[6] = col[0];
	packet[7] = col[2];

	hid.write(packet, 65);
}
