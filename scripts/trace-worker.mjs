import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { parentPort, workerData } from 'node:worker_threads';

const CALL_LIMIT = 4000;
const QUERIES = new Set([
	'hid.getLastReadSize',
	'hid.productId',
	'hid.endpoints',
	'hid.info',
	'leds.count',
	'leds.brightness',
	'leds.channelNames',
	'host.getProperty',
	'host.motherboardName',
	'settings.get',
	'fans.disabled',
]);
const SCENARIOS = {
	quiet: { color: [10, 20, 30], read: [], lastReadSize: 0 },
	talkative: {
		color: [200, 100, 50],
		read: Array.from({ length: 64 }, (_, index) => (index * 7) % 256),
		lastReadSize: 64,
	},
};

let calls = [];
let scenario = SCENARIOS.quiet;

function recorder(prefix) {
	const make = (trail) =>
		new Proxy(function () {}, {
			get(_, key) {
				if (key === 'toJSON') return undefined;
				if (key === Symbol.toPrimitive) return () => 0;
				if (key === 'length') return 0;
				if (key === Symbol.iterator) return function* () {};
				return make([...trail, String(key)]);
			},
			apply(_, __, args) {
				if (calls.length > CALL_LIMIT) throw new Error('too many calls');
				const name = trail.join('.');
				if (!QUERIES.has(`${prefix}.${name}`)) calls.push(`${prefix}.${name}(${JSON.stringify(args)})`);
				const last = trail[trail.length - 1];
				if (last === 'color' || last === 'colorArray') return scenario.color;
				if (last === 'read' || last === 'getReport') return scenario.read;
				if (last === 'getLastReadSize') return scenario.lastReadSize;
				if (last === 'productId' || last === 'count' || last === 'brightness') return 0;
				if (last === 'endpoints' || last === 'channelNames') return [];
				return make([]);
			},
		});
	return make([]);
}

const scrub = (line) =>
	line
		.replace(/at (\S+) \(\S*?:\d+:\d+\(\):\d+\)/g, 'at $1')
		.replace(/(file:\/\/\/|[A-Za-z]:[\\/])[^\s"')]*/g, '<path>')
		.replace(/\\n\s+at .*/g, '');

const summarize = (rawLines) => {
	const lines = rawLines.map(scrub);
	return {
		calls: lines.length,
		hash: createHash('sha1').update(lines.join('\n')).digest('hex').slice(0, 16),
	};
};

async function trace(url, manifest) {
	const result = {};
	for (const [name, data] of Object.entries(SCENARIOS)) {
		scenario = data;
		let tick = 1_000_000;
		let seed = 12345;
		Date.now = () => (tick += 7);
		Math.random = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
		for (const key of ['hid', 'leds', 'subdevices', 'fans', 'host', 'settings']) globalThis[key] = recorder(key);
		globalThis.log = (...args) => calls.push(`log(${JSON.stringify(args)})`);
		for (const control of manifest.controls) globalThis[control.property] = control.default;
		const module = await import(url);
		const phases = {};
		for (const phase of ['init', 'render', 'shutdown']) {
			calls = [];
			try {
				module[phase]?.();
			} catch (error) {
				calls.push(`THROW ${String(error.message).slice(0, 80)}`);
			}
			phases[phase] = summarize(calls);
		}
		result[name] = phases;
	}
	return result;
}

const url = pathToFileURL(workerData.file).href;
const { manifest } = await import(url);
parentPort.postMessage(await trace(url, manifest));
