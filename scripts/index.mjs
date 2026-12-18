import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildDeviceTable, buildIndex, loadDevices, root } from './lib.mjs';

const devices = await loadDevices();
await writeFile(path.join(root, 'index.json'), buildIndex(devices));
await writeFile(path.join(root, 'docs', 'supported-devices.md'), buildDeviceTable(devices));
console.log(`Indexed ${devices.length} devices.`);
