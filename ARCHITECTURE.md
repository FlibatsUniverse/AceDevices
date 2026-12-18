# Architecture

AceDevices is a folder of device modules and the tools that check them. Ace reads `index.json`, matches the USB devices that are plugged in, then loads only the modules it needs into a sandbox and runs them.

## Layout

| Path | Purpose |
|---|---|
| `devices/<vendor>/` | One module per device, named `<slug>.ts`. |
| `lib/` | Code shared by several devices. Modules may import only from here. |
| `host.d.ts` | The types of the host API that every module can use. |
| `index.json` | Generated map of USB ids to devices. Rebuilt by `bun run index`. |
| `scripts/` | The validator, the index builder and the trace tools. |
| `tests/` | The tests that run in CI, and the stored trace of host calls. |
| `docs/` | Guides for contributors and the generated table of supported devices. |

## How a device runs

1. Ace looks up the vendor and product id of each plugged in device in `index.json`.
2. It loads the module and calls `match` for each HID interface of the device to choose the one to use.
3. It calls `init` once, then `render` for every frame, then `shutdown` when Ace stops or the computer sleeps.
4. The module reads colors from the canvas with `leds.color` and writes reports with `hid`.

Modules run in a sandbox. They reach the device only through the host API, and they have no network, file, timer or process access.

## Where to read more

- [docs/adding-a-device.md](docs/adding-a-device.md) to add a device.
- [docs/device-format.md](docs/device-format.md) for the manifest and the exports.
- [docs/host-api.md](docs/host-api.md) for everything a module can call.
- [docs/usb-access.md](docs/usb-access.md) for finding ids and protocols.
- [docs/lighting-controls.md](docs/lighting-controls.md) for the controls every device has.
- [docs/shared-code.md](docs/shared-code.md) for `lib/`.
- [docs/testing.md](docs/testing.md) for the checks and tests.
- [docs/known-issues.md](docs/known-issues.md) for things that look wrong and are left alone.
- [docs/supported-devices.md](docs/supported-devices.md) for every device.
