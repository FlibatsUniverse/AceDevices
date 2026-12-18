# Host API

Modules reach the world only through the globals below. The types are in `host.d.ts` at the root of the repository.

## hid

Raw access to the device. Reads and writes go through the endpoint chosen with `setEndpoint`, or the one `match` returned.

| Call | Meaning |
|---|---|
| `hid.write(data, length?)` | Writes an output report. Returns the number of bytes written, or `-1` on failure. |
| `hid.sendReport(data, length?)` | Sends a feature report. |
| `hid.read(data, length, timeout?)` | Reads a report of up to `length` bytes into a list. The list can be empty. |
| `hid.getReport(data, length)` | Reads a feature report. |
| `hid.setEndpoint(interface, usage, usagePage, collection?)` | Chooses the HID interface that later calls use. |
| `hid.pause(milliseconds)` | Waits. Use it only where the device needs time to answer. |
| `hid.clearReadBuffer()` | Throws away reports that have not been read yet. |
| `hid.getLastReadSize()` | The length of the report the last `read` returned. |
| `hid.productId()` | The product id of the open device. |
| `hid.controlTransfer(requestType, request, value, index, data, length, timeout)` | A raw USB control transfer, for devices that do not speak HID. |
| `hid.bulkTransfer(endpoint, data, length)` | A raw USB bulk transfer. |
| `hid.flush()` | Sends anything that is still queued. |
| `hid.info()` | The reported properties of the open interface. |
| `hid.endpoints()` | The HID interfaces of the device. |

The first byte of a report is the report id. Pass `0x00` when the device has no numbered reports.

## leds

Colors for the LEDs. The canvas holds the effect that the user chose, and a module samples it at the position of each LED.

| Call | Meaning |
|---|---|
| `leds.color(x, y)` | The color of the canvas at a position, as `[red, green, blue]`. |
| `leds.colorArray(override, count, layout, order)` | The colors for one channel of `count` LEDs, as a flat list. `layout` is `'Inline'` or another arrangement and `order` is the byte order such as `'RGB'` or `'RBG'`. |
| `leds.channel(name)` | A lighting channel, such as a strip header. Its `ledCount` says how many LEDs the user set. |
| `leds.addChannel(...)`, `leds.removeChannel(...)` | Adds or removes a channel. |
| `leds.channelNames()` | The channels the device has. |
| `leds.channelPulseColor(name)` | The color a channel shows while it pulses. |
| `leds.setControllable(names, positions)` | Replaces the LED layout while the module runs, for devices whose layout depends on the model. |
| `leds.setLimit(count)` | Limits how many LEDs the device may have in total. |
| `leds.count()`, `leds.brightness()` | The number of LEDs and the brightness the user chose. |

## subdevices

Strips, fans and headers that hang off a controller and have a layout of their own.

| Call | Meaning |
|---|---|
| `subdevices.create(name)` | Adds a sub device. |
| `subdevices.setName(name, label)` | Sets the label shown for it. |
| `subdevices.setSize(name, width, height)` | Sets the size of its grid. |
| `subdevices.setLeds(name, names, positions)` | Sets its LED layout. |
| `subdevices.setImage(name, image)` | Sets its picture. Use an empty string for none. |
| `subdevices.remove(name)` | Removes it. |
| `subdevices.color(name, x, y)` | The color of the canvas at a position of the sub device. |

## fans

Fan speed and temperature, for devices that report them.

| Call | Meaning |
|---|---|
| `fans.disabled()` | True when the user turned fan control off. |
| `fans.create(name)`, `fans.remove(name)` | Adds or removes a fan. |
| `fans.setRpm(name, rpm)` | Reports the speed of a fan. |
| `fans.level(name)`, `fans.normalizedLevel(name)` | The speed the user asked for. `normalizedLevel` is a value from 0 to 1. |
| `fans.createSensor(name)`, `fans.removeSensor(name)` | Adds or removes a temperature sensor. |
| `fans.setTemperature(name, value)` | Reports a temperature. |

## host

| Call | Meaning |
|---|---|
| `host.setName(name)` | Changes the name shown for the device. |
| `host.setSize([width, height])` | Changes the size of the grid. |
| `host.addFeature(name)` | Tells Ace the device has a feature, such as `battery`. |
| `host.motherboardName()` | The name of the motherboard, for devices that depend on it. |
| `host.notify(title, message, level, link)` | Shows a notice to the user. |

## log

`log(...)` writes to the Ace log. Log what helps someone who reports a bug, such as the firmware version, and do not log inside `render`.

## What is not available

There is no network, file, timer or process access, and no `console`. A module that needs something that is missing should say so in an issue instead of working around it.
