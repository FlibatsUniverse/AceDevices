# Adding a Device

This guide takes you from a device that Ace does not know to a pull request. Read [device-format.md](device-format.md) and [host-api.md](host-api.md) alongside it.

## Before you start

- Check [supported-devices.md](supported-devices.md) and the open issues. The device may already be there under another name.
- You need the device in your hands. A module that was never run on the real hardware will not be merged.
- You need to know how the device is lit. That means its USB vendor and product id, which interface takes the lighting commands, and the bytes it expects. [usb-access.md](usb-access.md) explains how to find them.
- Only write protocol code that you worked out yourself or that comes with a license that lets you reuse it.

## Steps

1. Pick the closest existing device of the same maker or the same kind, and copy its file to `devices/<vendor>/<slug>.ts`. The vendor folder is lower case, the slug is lower case with dashes, and both match the id in the manifest.
2. Fill in the manifest. Set the id, name, vendor, kind and every USB id the device uses. Set `grid` to the size of the LED layout, or `[0, 0]` if the device only has sub devices. Add the names of programs that fight over the device to `conflicts`.
3. Write the LED layout. `ledNames()` returns one name per LED and `ledPositions()` returns one `[x, y]` per LED on the grid, in the same order.
4. Write `match(endpoint)` if the device has more than one HID interface. Return true for the one that takes lighting commands.
5. Write `init()`. Open the right endpoint, ask the device what it is if you need to, and switch it to software control.
6. Write `render()`. Read a color for each LED and send it. Do not do more work than one frame needs.
7. Write `shutdown(suspend)`. Give the device back the way you found it, or set the shutdown color. Never write colors to the memory of the device.
8. Run `bun run index` to add the device to `index.json` and the supported devices table.
9. Run `bun run ci` and fix what it reports.
10. If the device sends nothing on its own accord, set `steady: true` only when it may save the colors it receives, as described in [usb-access.md](usb-access.md).
11. Test on the real device. Check every LED, check that a change of color arrives within a frame, and check that closing Ace leaves the device in a good state.
12. Open a pull request. Say which firmware you tested, and say what you could not test.

## A small example

This keyboard has 4 LEDs in a row, takes 64 byte reports on interface 1 and wants a `0x07` command followed by one red, green and blue byte per LED.

```ts
export const manifest: Manifest = {
  id: 'example/tiny-keyboard',
  name: 'Example Tiny Keyboard',
  vendor: 'example',
  kind: 'keyboard',
  usb: [{ vid: 0x1234, pid: 0x5678 }],
  grid: [4, 1],
  conflicts: ['ExampleHub.exe'],
  controls: [
    {
      property: 'shutdownColor',
      group: 'lighting',
      label: 'Shutdown Color',
      type: 'color',
      default: '#000000',
    },
    {
      property: 'LightingMode',
      group: 'lighting',
      label: 'Lighting Mode',
      type: 'combobox',
      values: ['Canvas', 'Forced'],
      default: 'Canvas',
    },
    {
      property: 'forcedColor',
      group: 'lighting',
      label: 'Forced Color',
      type: 'color',
      default: '#ffffff',
    },
  ],
};

declare let shutdownColor: string;
declare let LightingMode: string;
declare let forcedColor: string;

const names = ['One', 'Two', 'Three', 'Four'];
const positions = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
];

export function ledNames(): string[] {
  return names;
}

export function ledPositions(): number[][] {
  return positions;
}

export function match(endpoint: HidEndpoint): boolean {
  return endpoint.interface === 1;
}

function send(color: (index: number) => number[]): void {
  const report = new Array(64).fill(0);
  report[0] = 0x07;

  for (let index = 0; index < names.length; index++) {
    report.splice(1 + index * 3, 3, ...color(index));
  }

  hid.write(report, 64);
}

export function init(): void {}

export function render(): void {
  send((index) =>
    LightingMode === 'Forced'
      ? hexToRgb(forcedColor)
      : leds.color(positions[index][0], positions[index][1]),
  );
}

export function shutdown(): void {
  send(() => hexToRgb(shutdownColor));
}
```

The example imports `hexToRgb` from `../../lib/color`.

## Review checklist

- The id, the folder and the file name agree.
- Every USB id is one the device really reports.
- `shutdown` restores the device and nothing is written to its memory.
- The module only uses `hid`, `leds`, `subdevices`, `fans`, `host` and `log`, and imports only from `lib`.
- `bun run ci` passes.
- You tested on the hardware and the pull request says how.
