/**
 * Exclusive or of the first `length` bytes.
 */
export function xorChecksum(data: number[], length: number): number {
	let crc = 0;
	for (let index = 0; index < length; index++) crc ^= data[index];
	return crc;
}

/**
 * The Razer report checksum: exclusive or of bytes 3 through 88.
 */
export function razerCrc(report: number[]): number {
	let crc = 0;
	for (let index = 3; index < 89; index++) crc ^= report[index];
	return crc;
}
