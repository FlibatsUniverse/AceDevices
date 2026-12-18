# Shared Code

Code that several devices need lives in `lib/`. A module imports it from `../../lib/<name>`, and from nowhere else.

| File | What it holds |
|---|---|
| `color.ts` | `hexToRgb`, which turns `#ff8800` into `[255, 136, 0]` and throws on bad text, and `hexToRgbOrEmpty`. |
| `hex.ts` | `hexBytes`, `writeHex` and `sendReportHex`, for packets written as text such as `00 1f a0`. |
| `checksum.ts` | `xorChecksum`, and `razerCrc` for the report checksum of Razer devices. |
| `binary.ts` | `decimalToHex`, `getKeyByValue` and `littleEndian`. |
| `qmk.ts` | `QmkLink`, which speaks the QMK lighting protocol, and `sendQmkColors`, which sends a frame to such a keyboard. |
| `razer.ts` | `readInt16BigEndian` and `ByteTracker`, which reports the macro keys pressed and released between two reads. |
| `corsair-modern.ts` | `ModernCorsairProtocol`, the protocol class of the modern Corsair devices. |

## Adding to lib

Move code into `lib/` when two or more devices need the same code and behave the same. Do not move code that only looks similar. A difference between devices becomes an option or a parameter, never a second copy.

- One concern per file, with a name that says what it is.
- Doc comments on everything that is exported.
- No state at the top level of a file. A device that needs state creates an object, as `QmkLink` does.
- Unit tests in `tests/lib.test.mjs`.

After the move, run `bun run golden`. Every device must still make the same calls to the host. See [testing.md](testing.md).
