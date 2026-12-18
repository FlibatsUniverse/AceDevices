import { QmkLink, sendQmkColors } from '../../lib/qmk';

export const manifest: Manifest = {
	id: 'qmk/keychron-q0-qmk-keyboard',
	name: 'Keychron Q0 QMK Keyboard',
	vendor: 'qmk',
	kind: 'keyboard',
	usb: [{ vid: 0x3434, pid: 0x0130 }],
	grid: [4, 6],
	conflicts: [],
	controls: [
		{
			property: 'shutdownMode',
			group: 'lighting',
			label: 'Shutdown Mode',
			type: 'combobox',
			values: ['Ace', 'Hardware'],
			default: 'Ace',
		},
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

declare let shutdownMode: any;
declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;

function Version() {
	return '1.1.4';
}

const vKeys = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const vKeyNames = [
	'Circle',
	'Triangle',
	'Square',
	'Cross',
	'NumLock',
	'Num /',
	'Num *',
	'Num -',
	'Num 7',
	'Num 8',
	'Num 9',
	'Num 4',
	'Num 5',
	'Num 6',
	'Num +',
	'Num 1',
	'Num 2',
	'Num 3',
	'Num 0',
	'Num .',
	'Num Enter',
];

const vKeyPositions = [
	[0, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[0, 1],
	[1, 1],
	[2, 1],
	[3, 1],
	[0, 2],
	[1, 2],
	[2, 2],
	[0, 3],
	[1, 3],
	[2, 3],
	[3, 3],
	[0, 4],
	[1, 4],
	[2, 4],
	[0, 5],
	[2, 5],
	[3, 5],
];

export function ledNames() {
	return vKeyNames;
}

export function ledPositions() {
	return vKeyPositions;
}

const qmk = new QmkLink(Version(), sendColors);

export function init(): void {
	qmk.start();
}

export function render(): void {
	sendColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		if (shutdownMode === 'Ace') {
			sendColors(shutdownColor);
		} else {
			qmk.effectDisable();
		}
	}
}

function sendColors(overrideColor?: any) {
	sendQmkColors(vKeys, vKeyPositions, overrideColor, LightingMode === 'Forced' ? forcedColor : undefined);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1;
}
