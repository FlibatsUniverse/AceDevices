import { razerCrc } from '../../lib/checksum';
import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-mouse-dock',
	name: 'Razer Mouse Dock',
	vendor: 'razer',
	kind: 'mouse',
	usb: [{ vid: 0x1532, pid: 0x007e }],
	grid: [6, 6],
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

const vLedNames = ['Dock'];
const vLedPositions = [[3, 3]];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x02;
	packet[7] = 0x00;
	packet[8] = 0x84;
	packet[9] = 0x00;
	packet[10] = 0x00;
	packet[89] = razerCrc(packet);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x02;
	packet[7] = 0x00;
	packet[8] = 0x04;
	packet[9] = 0x03;
	packet[10] = 0x00;
	packet[89] = razerCrc(packet);

	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x08;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x02;
	packet[7] = 0x00;
	packet[8] = 0x86;
	packet[9] = 0x00;
	packet[10] = 0x00;
	packet[89] = razerCrc(packet);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x06;
	packet[7] = 0x0f;
	packet[8] = 0x02;
	packet[9] = 0x00;
	packet[10] = 0x00;
	packet[11] = 0x08;
	packet[89] = razerCrc(packet);

	var packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x08;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[9] = 0x00;
	packet[10] = 0x00;
	packet[89] = razerCrc(packet);
}

function SendPacket(shutdown = false) {
	const packet: any[] = [];
	packet[0] = 0x00;
	packet[1] = 0x00;
	packet[2] = 0x1f;
	packet[3] = 0x00;
	packet[4] = 0x00;
	packet[5] = 0x00;
	packet[6] = 0x08;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[9] = 0x00;
	packet[10] = 0x00;

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		var col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = leds.color(iPxX, iPxY);
		}
		const iLedIdx = iIdx * 3 + 14;
		packet[iLedIdx] = col[0];
		packet[iLedIdx + 1] = col[1];
		packet[iLedIdx + 2] = col[2];
	}

	packet[89] = razerCrc(packet);

	hid.sendReport(packet, 91);
}

export function render(): void {
	SendPacket();
}

export function shutdown() {
	SendPacket(true);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0 && endpoint.usage === 0x0002;
}
