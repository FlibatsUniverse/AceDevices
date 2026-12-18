import { expect, test } from 'bun:test';
import { buildIndex, loadDevices, usbKey, validate } from '../scripts/lib.mjs';

const devices = await loadDevices();
const byId = new Map(devices.map((device) => [device.module?.manifest?.id, device]));

test('every device passes validation', () => {
	for (const device of devices) {
		expect({ path: device.path, errors: validate(device) }).toEqual({ path: device.path, errors: [] });
	}
});

test('ids are unique', () => {
	expect(byId.size).toBe(devices.length);
});

test('the index lists every device once', () => {
	const index = JSON.parse(buildIndex(devices));
	expect(index.devices.length).toBe(devices.length);
	expect(new Set(index.devices.map((entry) => entry.id)).size).toBe(devices.length);
});

test('Ace devices keep their USB ids', () => {
	const ids = (id) => byId.get(id).module.manifest.usb.map(usbKey);
	expect(ids('hyperx/alloy-origins-core')).toEqual(['0951:16e6', '03f0:098f']);
	expect(ids('hyperx/quadcast-s')).toContain('03f0:028c');
	expect(ids('hyperx/duocast')).toEqual(['03f0:098c']);
	expect(ids('msi/mystic-light-185')).toEqual(['1462:7c56']);
	expect(ids('steelseries/arctis-nova-3')).toEqual(['1038:12ec']);
});

test('headsets that only accept a color when it changes say so', () => {
	expect(byId.get('steelseries/arctis-nova-3').module.manifest.steady).toBe(true);
});

test('no device saves to the keyboard or mouse memory', async () => {
	const forbidden = /saveToFlash|saveToDevice|saveToMemory/i;
	for (const device of devices) {
		const source = await Bun.file(device.path).text();
		expect({ path: device.path, saves: forbidden.test(source.replace(/\/\/.*$/gm, '')) }).toEqual({
			path: device.path,
			saves: false,
		});
	}
});

test('every device makes the same hardware calls as the reference traces', async () => {
	const { differences } = await import('../scripts/golden.mjs');
	expect(await differences()).toEqual([]);
}, 120_000);

test('modules only use the sandbox host API and the shared lib', async () => {
	const forbidden =
		/(?<![.\w])(fetch|XMLHttpRequest|WebSocket|eval|require|console|setTimeout|setInterval|globalThis|window|navigator)\b|(?<![.\w])process\.|new Function|\bimport\(/;
	for (const device of devices) {
		const source = await Bun.file(device.path).text();
		const imports = [...source.matchAll(/^import .* from '([^']+)';$/gm)].map((match) => match[1]);
		expect({ path: device.path, imports: imports.filter((name) => !/^\.\.\/\.\.\/lib\/[a-z-]+$/.test(name)) }).toEqual({
			path: device.path,
			imports: [],
		});
		expect({ path: device.path, forbidden: forbidden.test(source) }).toEqual({ path: device.path, forbidden: false });
	}
});
