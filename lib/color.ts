/**
 * Splits a hex color such as `#ff8800` into red, green and blue. Throws when the text is not a hex color.
 */
export function hexToRgb(hex: string): Color {
	const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
	if (!result) throw new TypeError(`${hex} is not a hex color`);
	return [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)];
}

/**
 * Like `hexToRgb`, but returns an empty list when the text is not a hex color.
 */
export function hexToRgbOrEmpty(hex: string): number[] {
	return /^#?[a-f\d]{6}$/i.test(hex) ? hexToRgb(hex) : [];
}
