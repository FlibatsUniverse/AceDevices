import { beforeEach, expect, test } from 'bun:test';
import { decimalToHex, getKeyByValue, littleEndian } from '../lib/binary.ts';
import { razerCrc, xorChecksum } from '../lib/checksum.ts';
import { hexToRgb, hexToRgbOrEmpty } from '../lib/color.ts';
import { hexBytes, sendReportHex, writeHex } from '../lib/hex.ts';
import { ByteTracker, readInt16BigEndian } from '../lib/razer.ts';
import { QmkLink } from '../lib/qmk.ts';

let calls;
let reads;
let lastReadSize;

beforeEach(() => {
	calls = [];
	reads = [];
	lastReadSize = 0;
	globalThis.log = (...args) => calls.push(['log', ...args]);
	globalThis.host = { notify: (...args) => calls.push(['notify', ...args]) };
	globalThis.hid = {
		write: (...args) => (calls.push(['write', ...args]), 0),
		sendReport: (...args) => calls.push(['sendReport', ...args]),
		pause: (...args) => calls.push(['pause', ...args]),
		read: () => {
			const next = reads.shift() ?? [];
			lastReadSize = next.length;
			return next;
		},
		getLastReadSize: () => lastReadSize,
	};
});

test('hexToRgb reads colors with or without the hash', () => {
	expect(hexToRgb('#ff8800')).toEqual([255, 136, 0]);
	expect(hexToRgb('00FF7f')).toEqual([0, 255, 127]);
});

test('hexToRgb rejects text that is not a color', () => {
	expect(() => hexToRgb('red')).toThrow();
	expect(hexToRgbOrEmpty('red')).toEqual([]);
	expect(hexToRgbOrEmpty('#010203')).toEqual([1, 2, 3]);
});

test('checksums match the device formulas', () => {
	expect(xorChecksum([1, 2, 4, 8], 3)).toBe(7);
	const report = Array.from({ length: 90 }, (_, index) => index);
	let expected = 0;
	for (let index = 3; index < 89; index++) expected ^= index;
	expect(razerCrc(report)).toBe(expected);
});

test('hex strings become bytes and reports', () => {
	expect(hexBytes('00 1f A0')).toEqual([0, 31, 160]);
	writeHex('01 02', 64);
	sendReportHex('03', 8);
	expect(calls).toEqual([
		['write', [1, 2], 64],
		['sendReport', [3], 8],
	]);
});

test('binary helpers', () => {
	expect(decimalToHex(10)).toBe('0x0a');
	expect(decimalToHex(255, 4)).toBe('0x00ff');
	expect(decimalToHex(1, null)).toBe('0x01');
	expect(getKeyByValue({ 3: 'a', 4: 'b' }, 'b')).toBe(4);
	expect(getKeyByValue({ 3: 'a' }, 'z')).toBeNaN();
	expect(littleEndian([0x34, 0x12])).toBe(0x1234);
});

test('the QMK link starts by asking the keyboard what it runs', () => {
	const link = new QmkLink('1.0.0', () => {});
	link.start();
	const writes = calls.filter(([kind]) => kind === 'write').map(([, data]) => data[1]);
	expect(writes).toEqual([0x28, 0x21, 0x22, 0x23, 0x27, 0x25]);
});

test('the QMK link remembers the firmware and led count it is told about', () => {
	const link = new QmkLink('1.0.0', () => {});
	link.processCommands([0, 0x28, 2]);
	link.processCommands([0, 0x27, 87]);
	expect(link.isVia).toBe(true);
	expect(link.ledCount).toBe(87);
});

test('the QMK link sends a frame when the keyboard asks for one', () => {
	let frames = 0;
	new QmkLink('1.0.0', () => frames++).processCommands([0, 0x24]);
	expect(frames).toBe(1);
});

test('the QMK link warns about a protocol version it does not know', () => {
	new QmkLink('1.0.0', () => {}).processCommands([0, 0x22, 9, 9, 9]);
	expect(calls.some(([kind]) => kind === 'notify')).toBe(true);
});

test('readInt16BigEndian reads the high byte first', () => {
	expect(readInt16BigEndian([0x12, 0x34])).toBe(0x1234);
});

test('ByteTracker reports added and removed values', () => {
	const tracker = new ByteTracker([1, 2]);
	expect(tracker.changed([1, 2])).toBe(false);
	expect(tracker.changed([2, 3])).toBe(true);
	expect(tracker.added).toEqual([3]);
	expect(tracker.removed).toEqual([1]);
});
