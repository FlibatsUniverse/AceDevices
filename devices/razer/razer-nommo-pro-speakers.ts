import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'razer/razer-nommo-pro-speakers',
	name: 'Razer Nommo Pro',
	vendor: 'razer',
	kind: 'speaker',
	usb: [{ vid: 0x1532, pid: 0x0518 }],
	grid: [1, 1],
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

const Nommo = {
	Speaker_Left: {
		devicename: 'Left Speaker',
		deviceid: 0,
		devicecrc: 16,
		lednames: ['Left 1', 'Left 2', 'Left 3', 'Left 4', 'Left 5', 'Left 6', 'Left 7', 'Left 8'],
		ledpos: [
			[2, 3],
			[3, 2],
			[3, 1],
			[2, 0],
			[1, 0],
			[0, 1],
			[0, 2],
			[1, 3],
		],
		width: 4,
		height: 4,
	},
	Speaker_Right: {
		devicename: 'Right Speaker',
		deviceid: 1,
		devicecrc: 17,
		lednames: ['Right 1', 'Right 2', 'Right 3', 'Right 4', 'Right 5', 'Right 6', 'Right 7', 'Right 8'],
		ledpos: [
			[2, 3],
			[3, 2],
			[3, 1],
			[2, 0],
			[1, 0],
			[0, 1],
			[0, 2],
			[1, 3],
		],
		width: 4,
		height: 4,
	},
};

export function init(): void {
	subdevices.create('LeftSpeaker');
	subdevices.setName('LeftSpeaker', `${Nommo.Speaker_Left.devicename}`);

	subdevices.setSize('LeftSpeaker', Nommo.Speaker_Left.width, Nommo.Speaker_Left.height);
	subdevices.setLeds('LeftSpeaker', Nommo.Speaker_Left.lednames, Nommo.Speaker_Left.ledpos);

	subdevices.create('RightSpeaker');
	subdevices.setName('RightSpeaker', `${Nommo.Speaker_Right.devicename}`);

	subdevices.setSize('RightSpeaker', Nommo.Speaker_Right.width, Nommo.Speaker_Right.height);
	subdevices.setLeds('RightSpeaker', Nommo.Speaker_Right.lednames, Nommo.Speaker_Right.ledpos);
}

export function render(): void {
	sendColors();
}

export function shutdown() {
	sendColors(true);
}

function sendColors(shutdown = false) {
	const packet: any[] = [];

	packet[2] = 0x1f;
	packet[6] = 0x1d;
	packet[7] = 0x0f;
	packet[8] = 0x03;
	packet[13] = 0x07;

	for (let iIdx = 0; iIdx < Object.keys(Nommo).length; iIdx++) {
		const Speaker = Object.values(Nommo)[iIdx];

		for (let i = 0; i < Object.values(Nommo)[iIdx].ledpos.length; i++) {
			const iPxX = Speaker.ledpos[i][0];
			const iPxY = Speaker.ledpos[i][1];
			var col;

			if (shutdown) {
				col = hexToRgb(shutdownColor);
			} else if (LightingMode === 'Forced') {
				col = hexToRgb(forcedColor);
			} else {
				if (iIdx == 0) {
					col = subdevices.color('LeftSpeaker', iPxX, iPxY);
				} else {
					col = subdevices.color('RightSpeaker', iPxX, iPxY);
				}
			}

			const iLedIdx = i * 3 + 14;

			packet[iLedIdx] = col[0];
			packet[iLedIdx + 1] = col[1];
			packet[iLedIdx + 2] = col[2];
		}

		packet[11] = Speaker.deviceid;
		packet[89] = Speaker.devicecrc;
		hid.sendReport(packet, 91);
		hid.pause(1);
	}
}

export function match(endpoint: HidEndpoint) {
	return (
		endpoint.interface === 1 &&
		endpoint.usage === 0x0003 &&
		endpoint.usage_page === 0x0001 &&
		endpoint.collection === 0x0000
	);
}
