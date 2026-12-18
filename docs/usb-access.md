# USB Access

This page explains how to find out what a device needs, and how modules talk to it.

## Finding the ids

On Windows, open Device Manager, open the properties of the device, and read the hardware ids on the Details tab. A value such as `HID\VID_03F0&PID_098F` means vendor id `0x03f0` and product id `0x098f`. A device can show up with different product ids in different modes, for example wired and wireless. Add every one to `usb`.

## Interfaces

A single USB device often has several HID interfaces. Keyboards use one for the keys, one for media keys and one for vendor commands. Lighting almost always uses the vendor one.

Each interface has a usage page and a usage. Vendor interfaces typically use a usage page of `0xff00` or higher. Ace passes every interface to the `match` function of the module, as an object with `interface`, `usage`, `usage_page` and `collection`. Return true for the one that takes lighting commands.

```ts
export function match(endpoint: HidEndpoint): boolean {
  return endpoint.interface === 1 && endpoint.usage_page === 0xff00;
}
```

If one module needs several interfaces, choose each with `hid.setEndpoint(interface, usage, usagePage)` before you read or write.

## Finding the protocol

You have three honest ways to learn how a device is lit.

- Read the documentation of the maker, when there is any.
- Capture the traffic between the maker software and the device with a USB analyzer such as Wireshark with USBPcap, change one thing at a time in the software, and note which bytes change.
- Start from an existing module for a device of the same maker. Makers reuse protocols across models, so a nearby device is often one byte away.

Write down what each byte means as you learn it. A module with named constants is easier to review than one with bare numbers.

## Reports

Most devices want an output report. Use `hid.write(data, length)` with the report id as the first byte. If the device has no numbered reports, the first byte is `0x00`. Some devices want a feature report instead, which is `hid.sendReport(data, length)`, and a few want a raw control or bulk transfer.

Pass the exact length the device expects. A report that is too short is often ignored without an error.

When the device answers, use `hid.read(data, length, timeout)` and check the length of the result. A device that does not answer returns an empty list.

## Sending colors

`render` runs for every frame. Sending a full frame each time is fine for most devices. For slow devices set `interval` in the manifest to the number of milliseconds between frames.

Some devices save the colors they receive to their own memory. Every write wears that memory out, and the colors stay after Ace closes. For those devices:

- Set `steady: true` in the manifest, so Ace sends a color only when it changes.
- Never set a flag that tells the device to save.
- Restore the original state in `shutdown`.

If you are not sure whether a device saves, treat it as if it does.

## Safety

A module must never:

- write colors or settings to the memory of a device,
- send a command that changes firmware, key mappings or macros,
- send a command you do not understand, even if the maker software does.

If a feature needs one of those, leave it out of the module.
