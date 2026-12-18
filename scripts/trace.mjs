import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { Worker } from 'node:worker_threads';

const TIMEOUT = 30_000;
const WORKERS = 8;

async function walk(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const nested = await Promise.all(
		entries.map((entry) => {
			const full = path.join(directory, entry.name);
			if (entry.isDirectory()) return walk(full);
			return entry.name.endsWith('.ts') ? [full] : [];
		}),
	);
	return nested.flat().sort();
}

function run(file) {
	return new Promise((resolve) => {
		const worker = new Worker(new URL('./trace-worker.mjs', import.meta.url), { workerData: { file } });
		const timer = setTimeout(() => {
			worker.terminate();
			resolve({ failure: 'timeout' });
		}, TIMEOUT);
		worker.once('message', (value) => {
			clearTimeout(timer);
			worker.terminate();
			resolve(value);
		});
		worker.once('error', (error) => {
			clearTimeout(timer);
			resolve({ failure: String(error.message).slice(0, 120) });
		});
	});
}

/**
 * Runs every device against recording host stubs and summarizes the hardware calls it makes.
 */
export async function traceAll(directory) {
	const root = path.resolve(directory);
	const files = await walk(root);
	const result = {};
	let next = 0;
	await Promise.all(
		Array.from({ length: WORKERS }, async () => {
			while (next < files.length) {
				const file = files[next++];
				const id = path.relative(root, file).replaceAll('\\', '/').replace(/\.ts$/, '');
				result[id] = await run(file);
			}
		}),
	);
	return Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
}

if (import.meta.main) {
	const traces = await traceAll(process.argv[2] ?? 'devices');
	process.stdout.write(`${JSON.stringify(traces, null, 1)}\n`);
}
