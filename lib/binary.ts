/**
 * Formats a number as `0x` followed by hex digits, padded to at least `padding` digits.
 */
export function decimalToHex(value: number, padding: number | null = 2): string {
	let hex = Number(value).toString(16);
	const width = padding === null ? 2 : padding;

	while (hex.length < width) {
		hex = '0' + hex;
	}

	return '0x' + hex;
}

/**
 * Finds the numeric key of the first entry of `object` that holds `value`, or NaN when none does.
 */
export function getKeyByValue(object: Record<string, unknown>, value: unknown): number {
	const key = Object.keys(object).find((name) => object[name] === value);

	return parseInt(key || '');
}

/**
 * Combines bytes into one number, with the first byte as the lowest.
 */
export function littleEndian(bytes: number[]): number {
	let result = 0;

	for (let index = 0; index < bytes.length; index++) {
		result += bytes[index] << (8 * index);
	}

	return result;
}
