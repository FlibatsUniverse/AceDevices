<h1>
  <img src="./assets/logo.svg" alt="" width="40" align="left">
  AceDevices
</h1>

[![Build](https://img.shields.io/github/actions/workflow/status/FlibatsUniverse/AceDevices/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=FFD94A&label=Build&labelColor=101018&color=FFD94A)](https://github.com/FlibatsUniverse/AceDevices/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-GPL--3.0--or--later-FFD94A?style=for-the-badge&logo=gnu&logoColor=FFD94A&labelColor=101018)](LICENSE)
[![Discord](https://img.shields.io/badge/Discord-Join-FFD94A?style=for-the-badge&logo=discord&logoColor=FFD94A&labelColor=101018)](https://www.flibat.com/discord)
[![Stars](https://img.shields.io/github/stars/FlibatsUniverse/AceDevices?style=for-the-badge&logo=github&logoColor=FFD94A&label=Stars&labelColor=101018&color=FFD94A)](https://github.com/FlibatsUniverse/AceDevices/stargazers)

The device definitions for Ace, the native Windows app for your setup. Each device is one small TypeScript module that tells Ace how to find a piece of hardware, light it and put it back when Ace closes.

## Features

- 400+ devices: keyboards, mice, mousepads, headsets, microphones, controllers, coolers and motherboards
- One module per device, with its USB ids, controls and LED layout in a manifest at the top
- A small host API for HID, LEDs, sub devices and fans, and nothing else: no network, files or processes
- Nothing is ever saved to the memory of a device
- Shared code for the families of devices that used to copy each other, with a trace test that proves a change to it did not change what a device sends
- A generated `index.json` that maps USB ids to devices, so Ace finds what is plugged in without loading every module
- A validator and tests that run on every change

## Instructions

#### Prerequisites

- [Git](https://git-scm.com/downloads)
- [Bun](https://bun.sh)

#### Steps

1. Clone the repo
   - `git clone https://github.com/FlibatsUniverse/AceDevices.git && cd AceDevices`
2. Install the dependencies
   - `bun install`
3. Check every device
   - `bun run check`
4. Rebuild the index after you add or change a device
   - `bun run index`

## Adding a device

Start with [docs/adding-a-device.md](docs/adding-a-device.md). The format and the host API are described in [docs](docs), and the rules for a pull request are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Star History

<a href="https://star-history.com/#FlibatsUniverse/AceDevices&Timeline">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=FlibatsUniverse/AceDevices&type=Timeline&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=FlibatsUniverse/AceDevices&type=Timeline" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=FlibatsUniverse/AceDevices&type=Timeline" />
  </picture>
</a>
