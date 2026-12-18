/**
 * Parses a string of space separated hex bytes such as `00 1f a0` into numbers.
 */
export function hexBytes(text: string): number[] {
	return text.split(' ').map((byte) => parseInt(byte, 16));
}

/**
 * Writes a space separated hex string to the device as one output report.
 */
export function writeHex(text: string, size?: number): void {
	hid.write(hexBytes(text), size);
}

/**
 * Sends a space separated hex string to the device as one feature report.
 */
export function sendReportHex(text: string, size?: number): void {
	hid.sendReport(hexBytes(text), size);
}
