# Lighting Controls

Almost every device offers the same three controls, so the names and behavior are fixed. Copy them from an existing module, adjust the defaults, and keep the names.

## shutdownColor

The color the device shows after Ace closes or when the computer goes to sleep. It is a `color` control. The default is a color that suits the device, or black when it should go dark.

When `shutdown(suspend)` runs with `suspend` true, send black unless the device has a reason to stay lit.

## LightingMode

A `combobox` with the values `Canvas` and `Forced`. With `Canvas` the device shows the effect that the user chose in Ace, sampled with `leds.color(x, y)`. With `Forced` every LED shows `forcedColor`.

## forcedColor

The `color` shown in `Forced` mode.

## Using them together

```ts
declare let shutdownColor: string;
declare let LightingMode: string;
declare let forcedColor: string;

function ledColor(x: number, y: number, shutdown: boolean): number[] {
  if (shutdown) return hexToRgb(shutdownColor);
  if (LightingMode === 'Forced') return hexToRgb(forcedColor);
  return leds.color(x, y);
}
```

## Other controls

Add a control only when the device has a setting that changes how it behaves, such as a polling rate or a DPI stage. Give it a clear label and a default that matches what the device does out of the box. Do not add controls that write to the memory of the device. See [usb-access.md](usb-access.md).

A control that applies right away needs an `on<Property>Changed` function. See [device-format.md](device-format.md).
