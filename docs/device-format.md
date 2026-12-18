# Device Format

A device is one TypeScript module at `devices/<vendor>/<slug>.ts`. It exports a `manifest` and the functions that Ace calls. The types come from `host.d.ts` and need no import.

## Manifest

| Field | Type | Meaning |
|---|---|---|
| `id` | string | `<vendor>/<slug>`, equal to the path of the file without `devices/` and `.ts`. Unique. |
| `name` | string | The name shown in Ace. |
| `vendor` | string | The folder name. |
| `kind` | string | One of keyboard, mouse, mousepad, headset, microphone, speaker, monitor, laptop, motherboard, gpu, memory, cooler, controller or other. |
| `usb` | list | One or more `{ vid, pid }` pairs, as whole numbers up to `0xffff`. |
| `grid` | `[width, height]` | The size of the LED layout in whole LEDs. Use `[0, 0]` for devices that only have sub devices. |
| `conflicts` | list | Names of programs that fight over the same hardware. Can be empty. |
| `controls` | list | The settings Ace shows for the device. See below. |
| `steady` | boolean | Optional. Send a color only when it changes. See [usb-access.md](usb-access.md). |
| `interval` | number | Optional. Milliseconds between frames, at least 10. |

## Controls

Each control has a `property`, a `label`, a `type` and a `default`. A control can also set `group`, `min`, `max`, `step`, `values` and `tooltip`.

| Type | Value the module sees |
|---|---|
| `color` | A hex string such as `#009bde`. |
| `combobox` | One of the strings in `values`. |
| `boolean` | `true` or `false`. |
| `number` | A number between `min` and `max`. |
| `textfield` | A string. |
| `hue` | A number from 0 to 360. |

The value of a control is available to the module as a global with the name in `property`. Declare it at the top of the module so the type check knows it:

```ts
declare let LightingMode: string;
```

If the module exports a function named `on<Property>Changed`, Ace calls it when the value changes. For the property `dpi1` the function is `ondpi1Changed`.

The three controls that almost every device has are described in [lighting-controls.md](lighting-controls.md).

## Exports

| Export | When it runs |
|---|---|
| `init()` | Once, after the device is opened. |
| `render()` | For every frame. Reads colors and writes reports. |
| `shutdown(suspend?)` | When Ace stops, and with `suspend` true when the computer goes to sleep. Put the device back the way you found it. |
| `match(endpoint)` | Optional. Called for each HID interface of the device. Return true for the one the module should use. Without it Ace uses the first. |
| `ledNames()` | The name of every LED, in order. |
| `ledPositions()` | The `[x, y]` of every LED on the grid, in the same order as the names. |

A module can export more camelCase functions when it needs them, for example a function that other parts of the module call through a control change.

## Header comment

Every file starts with a doc comment that says where its code came from. Keep it when you change a file, and add one to a new file. Code you wrote yourself says so.

## Rules

- Import only from `../../lib/<name>`. See [shared-code.md](shared-code.md).
- Use only the host API in [host-api.md](host-api.md). Modules have no network, files, timers or process access.
- Never save colors to the memory of a device. No save or flash commands.
- Keep the module self contained apart from `lib`. Modules never import each other.
- Use tabs. Keep comments to doc comments.
