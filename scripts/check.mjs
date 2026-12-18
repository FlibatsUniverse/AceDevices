import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { buildDeviceTable, buildIndex, loadDevices, root, validate } from './lib.mjs';

const devices = await loadDevices();
let failures = 0;

for (const device of devices) {
	for (const error of validate(device)) {
		failures++;
		console.error(`${device.path}: ${error}`);
	}
}

const ids = new Map();
for (const device of devices) {
	const id = device.module?.manifest?.id;
	if (id && ids.has(id)) {
		failures++;
		console.error(`${device.path}: id ${id} is also used by ${ids.get(id)}`);
	}
	ids.set(id, device.path);
}

const current = await readFile(path.join(root, 'index.json'), 'utf8').catch(() => '');
if (current !== buildIndex(devices)) {
	failures++;
	console.error('index.json is out of date. Run `bun run index`.');
}

const table = await readFile(path.join(root, 'docs', 'supported-devices.md'), 'utf8').catch(() => '');
if (table !== buildDeviceTable(devices)) {
	failures++;
	console.error('docs/supported-devices.md is out of date. Run `bun run index`.');
}

if (failures) {
	console.error(`${failures} problems in ${devices.length} devices.`);
	process.exit(1);
}
console.log(`${devices.length} devices are valid.`);
