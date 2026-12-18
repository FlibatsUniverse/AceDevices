import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'steelseries/steelseries-arena-9-speakers',
	name: 'SteelSeries Arena 9',
	vendor: 'steelseries',
	kind: 'speaker',
	usb: [{ vid: 0x1038, pid: 0x1a05 }],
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

export function subdeviceController() {
	return true;
}

const Arena = {
	Speaker_Left: {
		devicename: 'Left Speaker',
		deviceid: 0,
		lednames: ['Bottom Ring', 'Rear'],
		ledpos: [
			[0, 0],
			[0, 2],
		],
		width: 3,
		height: 3,
	},
	Speaker_Right: {
		devicename: 'Right Speaker',
		deviceid: 1,
		lednames: ['Bottom Ring', 'Rear'],
		ledpos: [
			[0, 0],
			[0, 2],
		],
		width: 3,
		height: 3,
	},
};

export function init(): void {
	subdevices.create('LeftSpeaker');
	subdevices.setName('LeftSpeaker', `${Arena.Speaker_Left.devicename}`);
	subdevices.setSize('LeftSpeaker', Arena.Speaker_Left.width, Arena.Speaker_Left.height);
	subdevices.setLeds('LeftSpeaker', Arena.Speaker_Left.lednames, Arena.Speaker_Left.ledpos);

	subdevices.create('RightSpeaker');
	subdevices.setName('RightSpeaker', `${Arena.Speaker_Right.devicename}`);
	subdevices.setSize('RightSpeaker', Arena.Speaker_Right.width, Arena.Speaker_Right.height);
	subdevices.setLeds('RightSpeaker', Arena.Speaker_Right.lednames, Arena.Speaker_Right.ledpos);
}

export function render(): void {
	SendColorPacket();
}

export function shutdown() {
	SendColorPacket(true);
}

function SendColorPacket(shutdown = false) {
	let LeftRGBData: any[] = [];
	let RightRGBData: any[] = [];

	for (let iIdx = 0; iIdx < Arena.Speaker_Left.ledpos.length; iIdx++) {
		const iPxX = Arena.Speaker_Left.ledpos[iIdx][0];
		const iPxY = Arena.Speaker_Left.ledpos[iIdx][1];

		let col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color('LeftSpeaker', iPxX, iPxY);
		}

		LeftRGBData = LeftRGBData.concat(col);
	}

	for (let iIdx = 0; iIdx < Arena.Speaker_Right.ledpos.length; iIdx++) {
		const iPxX = Arena.Speaker_Right.ledpos[iIdx][0];
		const iPxY = Arena.Speaker_Right.ledpos[iIdx][1];

		let col;

		if (shutdown) {
			col = hexToRgb(shutdownColor);
		} else if (LightingMode === 'Forced') {
			col = hexToRgb(forcedColor);
		} else {
			col = subdevices.color('RightSpeaker', iPxX, iPxY);
		}

		RightRGBData = RightRGBData.concat(col);
	}

	const RGBData = LeftRGBData.concat(RightRGBData);

	hid.write([0x06, 0xa7, 0x0f].concat(RGBData), 64);

	hid.pause(1);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 4 && endpoint.usage_page === 0xffc0;
}
