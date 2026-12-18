import { hexToRgb } from '../../lib/color';

export const manifest: Manifest = {
	id: 'mountain/mountain-makalu-67-mouse',
	name: 'Mountain Makalu 67',
	vendor: 'mountain',
	kind: 'mouse',
	usb: [{ vid: 0x3282, pid: 0x0003 }],
	grid: [3, 5],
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
		{
			property: 'SettingControl',
			group: 'mouse',
			label: 'Enable Setting Control',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'dpiStages',
			group: 'mouse',
			label: 'Number of DPI Stages',
			step: '1',
			type: 'number',
			min: '1',
			max: '5',
			default: '5',
		},
		{
			property: 'dpi1',
			group: 'mouse',
			label: 'DPI 1',
			step: '50',
			type: 'number',
			min: '200',
			max: '19000',
			default: '400',
		},
		{
			property: 'dpi2',
			group: 'mouse',
			label: 'DPI 2',
			step: '50',
			type: 'number',
			min: '200',
			max: '19000',
			default: '800',
		},
		{
			property: 'dpi3',
			group: 'mouse',
			label: 'DPI 3',
			step: '50',
			type: 'number',
			min: '200',
			max: '19000',
			default: '1200',
		},
		{
			property: 'dpi4',
			group: 'mouse',
			label: 'DPI 4',
			step: '50',
			type: 'number',
			min: '200',
			max: '19000',
			default: '1600',
		},
		{
			property: 'dpi5',
			group: 'mouse',
			label: 'DPI 5',
			step: '50',
			type: 'number',
			min: '200',
			max: '19000',
			default: '2000',
		},
		{
			property: 'pollingRate',
			group: 'mouse',
			label: 'Polling Rate',
			type: 'combobox',
			values: ['1000', '500', '250', '125'],
			default: '1000',
		},
		{
			property: 'debounce',
			group: 'mouse',
			label: 'Button Debounce',
			step: '1',
			type: 'number',
			min: '0',
			max: '12',
			default: '2',
		},
		{
			property: 'liftOffDistance',
			group: 'mouse',
			label: 'High Lift Off Distance',
			type: 'boolean',
			default: 'false',
		},
		{
			property: 'angleSnapping',
			group: 'mouse',
			label: 'Angle Snapping',
			type: 'boolean',
			default: 'false',
		},
	],
};

declare let shutdownColor: any;
declare let LightingMode: any;
declare let forcedColor: any;
declare let SettingControl: any;
declare let dpiStages: any;
declare let dpi1: any;
declare let dpi2: any;
declare let dpi3: any;
declare let dpi4: any;
declare let dpi5: any;
declare let pollingRate: any;
declare let debounce: any;
declare let liftOffDistance: any;
declare let angleSnapping: any;

const vLedNames = ['LED 1', 'LED 2', 'LED 3', 'LED 4', 'LED 5', 'LED 6', 'LED 7', 'LED 8'];
const vLedPositions = [
	[0, 0],
	[0, 1],
	[0, 2],
	[0, 3],
	[2, 3],
	[2, 2],
	[2, 1],
	[2, 0],
];

export function ledNames() {
	return vLedNames;
}

export function ledPositions() {
	return vLedPositions;
}

export function init(): void {
	hid.sendReport(
		[
			0xa1, 0x3c, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00,
			0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
			0x00, 0x00, 0x00, 0x64, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
			0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
		],
		64,
	);

	if (SettingControl) {
		setPollingRate(pollingRate);
		setDebounce(debounce);
		setAngleSnap(angleSnapping);
		setLiftOffDistance(liftOffDistance);
		setDPIStages(dpiStages);
	}
}

export function render(): void {
	sendColors();
}

export function shutdown(SystemSuspending?: boolean) {
	if (SystemSuspending) {
		sendColors('#000000');
	} else {
		sendColors(shutdownColor);
	}
}

export function onSettingControlChanged() {
	if (SettingControl) {
		setPollingRate(pollingRate);
		setDebounce(debounce);
		setAngleSnap(angleSnapping);
		setLiftOffDistance(liftOffDistance);
		setDPIStages(dpiStages);
	}
}

export function ondpiStagesChanged() {
	if (SettingControl) {
		setDPIStages(dpiStages);
	}
}

export function ondpi1Changed() {
	if (SettingControl) {
		setDPIStages(dpiStages, 1);
	}
}

export function ondpi2Changed() {
	if (SettingControl) {
		setDPIStages(dpiStages, 2);
	}
}

export function ondpi3Changed() {
	if (SettingControl) {
		setDPIStages(dpiStages, 3);
	}
}

export function ondpi4Changed() {
	if (SettingControl) {
		setDPIStages(dpiStages, 4);
	}
}

export function ondpi5Changed() {
	if (SettingControl) {
		setDPIStages(dpiStages, 5);
	}
}

function sendColors(overrideColor?: any) {
	const packet = [0xa1, 0x3c, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x0f];
	packet[41] = 0x64;

	for (let iIdx = 0; iIdx < vLedPositions.length; iIdx++) {
		const iPxX = vLedPositions[iIdx][0];
		const iPxY = vLedPositions[iIdx][1];
		let color;

		if (overrideColor) {
			color = hexToRgb(overrideColor);
		} else if (LightingMode === 'Forced') {
			color = hexToRgb(forcedColor);
		} else {
			color = leds.color(iPxX, iPxY);
		}

		const iLedIdx = iIdx * 3 + 17;
		packet[iLedIdx] = color[0];
		packet[iLedIdx + 1] = color[1];
		packet[iLedIdx + 2] = color[2];
	}

	hid.sendReport(packet, 64);
}

function setPollingRate(pollingRate?: any) {
	const packet = [0xa1, 0x0d, 0x01, 0x00, 0x00, 0x01, 1000 / pollingRate];
	hid.sendReport(packet, 64);
}

function setDebounce(debounce?: any) {
	const packet = [0xa1, 0x0d, 0x02, 0x00, 0x00, 0x01, debounce];
	hid.sendReport(packet, 64);
}

function setAngleSnap(angleSnap?: any) {
	const packet = [0xa1, 0x0d, 0x03, 0x00, 0x00, 0x01, angleSnap];
	hid.sendReport(packet, 64);
}

function setLiftOffDistance(liftOffDistance?: any) {
	const packet = [0xa1, 0x0d, 0x04, 0x00, 0x00, 0x01, liftOffDistance ? 0x01 : 0x00];
	hid.sendReport(packet, 64);
}

function setDPIStages(DPIStages?: any, currentStage = 1) {
	const packet = [0xa1, 0x0d, 0x0a, 0x00, 0x00, 0x01, DPIStages, currentStage];

	packet[16] = dpi1 & 0xff;
	packet[17] = (dpi1 >> 8) & 0xff;
	packet[18] = dpi1 & 0xff;
	packet[19] = (dpi1 >> 8) & 0xff;
	packet[20] = dpi2 & 0xff;
	packet[21] = (dpi2 >> 8) & 0xff;
	packet[22] = dpi2 & 0xff;
	packet[23] = (dpi2 >> 8) & 0xff;
	packet[24] = dpi3 & 0xff;
	packet[25] = (dpi3 >> 8) & 0xff;
	packet[26] = dpi3 & 0xff;
	packet[27] = (dpi3 >> 8) & 0xff;
	packet[28] = dpi4 & 0xff;
	packet[29] = (dpi4 >> 8) & 0xff;
	packet[30] = dpi4 & 0xff;
	packet[31] = (dpi4 >> 8) & 0xff;
	packet[32] = dpi5 & 0xff;
	packet[33] = (dpi5 >> 8) & 0xff;
	packet[34] = dpi5 & 0xff;
	packet[35] = (dpi5 >> 8) & 0xff;
	hid.sendReport(packet, 64);
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 1 && endpoint.usage === 0x0002 && endpoint.usage_page === 0xff01;
}
