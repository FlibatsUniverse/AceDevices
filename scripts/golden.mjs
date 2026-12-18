import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { root } from './lib.mjs';
import { traceAll } from './trace.mjs';

const golden = path.join(root, 'tests', 'golden.json');

/**
 * Lists the devices whose hardware calls differ from the stored trace.
 */
export async function differences() {
	const expected = JSON.parse(await readFile(golden, 'utf8'));
	const actual = await traceAll(path.join(root, 'devices'));
	const ids = new Set([...Object.keys(expected), ...Object.keys(actual)]);
	return [...ids].filter((id) => JSON.stringify(expected[id]) !== JSON.stringify(actual[id]));
}

if (import.meta.main) {
	if (process.argv.includes('--update')) {
		await writeFile(golden, `${JSON.stringify(await traceAll(path.join(root, 'devices')), null, 1)}\n`);
		console.log('Updated tests/golden.json.');
	} else {
		const changed = await differences();
		for (const id of changed) console.error(`${id} makes different hardware calls`);
		console.log(changed.length ? `${changed.length} devices changed.` : 'Every device makes the same hardware calls.');
		process.exit(changed.length ? 1 : 0);
	}
}
