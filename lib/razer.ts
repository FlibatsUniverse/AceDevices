/**
 * Reads a big endian 16 bit number from the first two bytes of `array`.
 */
export function readInt16BigEndian(array: number[]): number {
	return (array[1] & 0xff) | ((array[0] & 0xff) << 8);
}

/**
 * Remembers a list of values and reports which ones were added or removed by the next list.
 */
export class ByteTracker {
	current: number[];
	added: number[] = [];
	removed: number[] = [];

	constructor(start: number[]) {
		this.current = start;
	}

	/**
	 * Takes the new list and returns whether anything was added or removed since the last one.
	 */
	changed(next: number[]): boolean {
		const previous = this.current;
		this.added = next.filter((value) => !previous.includes(value));
		this.removed = previous.filter((value) => !next.includes(value));
		this.current = next;
		return this.added.length > 0 || this.removed.length > 0;
	}
}
