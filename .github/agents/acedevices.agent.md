---
name: AceDevices
description: Copilot agent for adding, changing and documenting device definitions for Ace, the native Windows app for your setup.
---

# AceDevices Agent

This agent works on AceDevices, the device definitions that Ace loads to control lighting and fans.

## Core Architecture

- **Modules**: one TypeScript module per device in `devices/<vendor>/<slug>.ts`, with a `manifest` and the lifecycle functions
- **Host API**: `hid`, `leds`, `subdevices`, `fans`, `host` and `log`, described in `docs/host-api.md`
- **Tooling**: Bun scripts in `scripts/` validate the modules and build `index.json`

## Agent Capabilities

- Add a device from its USB protocol, or fix the color output of an existing one
- Keep `index.json`, `README.md`, `ARCHITECTURE.md` and `docs/` in step with code changes
- Review a device module for writes that would wear out or change the memory of the hardware

## Rules

- Follow `.rules` and `.github/copilot-instructions.md`
- No AI generated comments, tabs for code, spaces for YAML, JSON and Markdown
- Run `bun run ci` before finishing
- Do not commit or push unless told to
