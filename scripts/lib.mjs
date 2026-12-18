import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const root = path.resolve(import.meta.dirname, '..');

export const KINDS = [
	'keyboard',
	'mouse',
	'mousepad',
	'headset',
	'microphone',
	'speaker',
	'monitor',
	'laptop',
	'motherboard',
	'gpu',
	'memory',
	'cooler',
	'controller',
	'other',
];

const CONTROL_TYPES = ['color', 'combobox', 'boolean', 'number', 'textfield', 'hue'];
const LAYOUT_EXCEPTIONS = new Set(['asus/asus-rog-claymore-ii']);
const HOST_GLOBALS = ['hid', 'leds', 'subdevices', 'fans', 'host', 'settings', 'log'];

const stub = new Proxy(function () {}, { get: () => stub, apply: () => stub });
for (const name of HOST_GLOBALS) {
	globalThis[name] = stub;
}

async function walk(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const nested = await Promise.all(
		entries.map((entry) => {
			const full = path.join(directory, entry.name);
			if (entry.isDirectory()) return walk(full);
			return entry.name.endsWith('.ts') ? [full] : [];
		}),
	);
	return nested.flat();
}

export async function loadDevices() {
	const files = (await walk(path.join(root, 'devices'))).sort();
	const devices = [];
	for (const file of files) {
		const relative = path.relative(root, file).replaceAll('\\', '/');
		try {
			const module = await import(pathToFileURL(file).href);
			devices.push({ path: relative, module });
		} catch (error) {
			devices.push({ path: relative, failure: error.message });
		}
	}
	return devices;
}

const hex = (value) => `0x${value.toString(16).padStart(4, '0')}`;

export function usbKey(entry) {
	return `${entry.vid.toString(16).padStart(4, '0')}:${entry.pid.toString(16).padStart(4, '0')}`;
}

export function validate(device) {
	const errors = [];
	if (device.failure) return [`does not load: ${device.failure}`];

	const { module } = device;
	const manifest = module.manifest;
	if (!manifest || typeof manifest !== 'object') return ['exports no manifest'];

	const expectedId = device.path.replace(/^devices\//, '').replace(/\.ts$/, '');
	if (manifest.id !== expectedId) errors.push(`id is ${manifest.id}, expected ${expectedId}`);
	if (typeof manifest.name !== 'string' || !manifest.name.trim()) errors.push('name is missing');
	if (manifest.vendor !== expectedId.split('/')[0]) errors.push('vendor does not match the folder');
	if (!KINDS.includes(manifest.kind)) errors.push(`kind ${manifest.kind} is not one of ${KINDS.join(', ')}`);

	if (!Array.isArray(manifest.usb) || manifest.usb.length === 0) {
		errors.push('usb needs at least one vid and pid');
	} else {
		const seen = new Set();
		for (const entry of manifest.usb) {
			const valid = [entry?.vid, entry?.pid].every((value) => Number.isInteger(value) && value >= 0 && value <= 0xffff);
			if (!valid) errors.push(`usb entry ${JSON.stringify(entry)} is not a 16 bit vid and pid`);
			else if (seen.has(usbKey(entry))) errors.push(`usb ${hex(entry.vid)}:${hex(entry.pid)} is listed twice`);
			else seen.add(usbKey(entry));
		}
	}

	const grid = manifest.grid;
	if (!Array.isArray(grid) || grid.length !== 2 || !grid.every((value) => Number.isInteger(value) && value >= 0)) {
		errors.push('grid must be [width, height] in whole LEDs, or [0, 0] for devices made of sub devices');
	}
	if (!Array.isArray(manifest.conflicts) || !manifest.conflicts.every((name) => typeof name === 'string')) {
		errors.push('conflicts must be a list of process names');
	}
	if ('steady' in manifest && typeof manifest.steady !== 'boolean') errors.push('steady must be true or false');
	if ('interval' in manifest && !(Number.isInteger(manifest.interval) && manifest.interval >= 10)) {
		errors.push('interval must be whole milliseconds, at least 10');
	}

	if (!Array.isArray(manifest.controls)) {
		errors.push('controls must be a list');
	} else {
		const properties = new Set();
		for (const control of manifest.controls) {
			if (typeof control?.property !== 'string' || !/^[A-Za-z_$][\w$]*$/.test(control.property)) {
				errors.push(`control ${JSON.stringify(control?.property)} is not a valid name`);
			} else if (properties.has(control.property)) {
				errors.push(`control ${control.property} is listed twice`);
			} else {
				properties.add(control.property);
			}
			if (typeof control?.label !== 'string') errors.push(`control ${control?.property} has no label`);
			if (!CONTROL_TYPES.includes(control?.type)) errors.push(`control ${control?.property} has type ${control?.type}`);
		}
	}

	if (typeof module.render !== 'function') errors.push('exports no render function');
	for (const name of ['init', 'shutdown', 'match', 'ledNames', 'ledPositions']) {
		if (name in module && typeof module[name] !== 'function') errors.push(`${name} must be a function`);
	}
	if (typeof module.ledNames === 'function' && typeof module.ledPositions === 'function') {
		try {
			if (!LAYOUT_EXCEPTIONS.has(manifest.id) && module.ledNames().length !== module.ledPositions().length)
				errors.push('ledNames and ledPositions differ in length');
		} catch (error) {
			errors.push(`the LED layout throws: ${error.message}`);
		}
	}
	return errors;
}

export function buildIndex(devices) {
	const entries = devices
		.filter((device) => !device.failure)
		.map(({ path: file, module }) => {
			const { id, name, vendor, kind, usb, steady, interval } = module.manifest;
			return {
				id,
				name,
				vendor,
				kind,
				usb: usb.map(usbKey),
				path: file,
				...(steady ? { steady } : {}),
				...(interval ? { interval } : {}),
			};
		})
		.sort((a, b) => a.id.localeCompare(b.id));
	return `${JSON.stringify({ version: 1, devices: entries }, null, 2)}\n`;
}

/**
 * Builds the table of every device in `docs/supported-devices.md`.
 */
export function buildDeviceTable(devices) {
	const rows = devices
		.filter((device) => !device.failure)
		.map(({ module }) => module.manifest)
		.sort((a, b) => a.id.localeCompare(b.id));
	const lines = [
		'# Supported Devices',
		'',
		`All ${rows.length} devices. This table is generated, so run \`bun run index\` instead of editing it. A device listed here has not necessarily been tested on hardware.`,
		'',
		'| Id | Name | Kind | USB ids | Sends colors only on change |',
		'|---|---|---|---|---|',
		...rows.map(
			(row) =>
				`| ${row.id} | ${row.name.trim().replaceAll('|', '/')} | ${row.kind} | ${row.usb.map(usbKey).join(', ')} | ${row.steady ? 'yes' : 'no'} |`,
		),
	];
	return `${lines.join('\n')}\n`;
}
