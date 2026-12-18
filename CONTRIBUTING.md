# Contributing to AceDevices

## Branches and pull requests

main is the stable branch and is what Ace reads. Create feature branches from main and target main. Never force-push main. Every pull request runs the CI workflow, which checks the format and types, validates every device and runs the tests.

## Conventional Commits

Use Conventional Commits for new commits and pull request titles:

```text
feat(hyperx): add the Pulsefire Haste
fix(msi): keep the header color after sleep
docs(readme): describe the host API
ci(deps): pin action versions
```

Format: type(optional-scope): description. Types include feat, fix, docs, style, refactor, perf, test, build, ci, chore and revert. Use ! or a BREAKING CHANGE: footer for breaking changes. Squash titles must follow this format.

## Layout

Devices are in `devices/<vendor>/<slug>.ts`. Code shared by several devices is in `lib`. The validator, the index builder and the trace tools are in `scripts`, and the tests are in `tests`. `index.json` and `docs/supported-devices.md` are generated, so never edit them by hand.

## Adding or changing a device

1. Copy a device of the same kind and give it the next free `<vendor>/<slug>` id.
2. Fill in the manifest: name, kind, USB ids, grid, conflicts and controls.
3. Write `init`, `render` and `shutdown`. Restore what you changed in `shutdown`.
4. Move code into `lib` only when two or more devices need the same code with the same behavior.
5. Run `bun run index` and `bun run ci`. A change to the calls a device makes to the host must be intended. If it is, run `bun scripts/golden.mjs --update` and explain the change in the pull request.
6. Test on the real device and say which firmware you used in the pull request. A device is not marked as tested until someone has done this.

A device is never allowed to save colors to its own memory. If a device wears out when it gets a color every frame, set `steady: true` in its manifest instead.

## Code

Follow .rules for style, content and security. Tabs for code, two spaces for YAML, JSON and Markdown. Use only the host API in [docs/host-api.md](docs/host-api.md). To add a device, follow [docs/adding-a-device.md](docs/adding-a-device.md).

## License

By contributing, you agree that your changes are licensed under the GPL-3.0-or-later, like the rest of the repository. Only submit protocol work that you wrote, or that has a license that allows it, and credit the source in the header comment of the file. Never remove or rewrite the credit of code that came from somewhere else.

## AI assistance

Disclose the tool and scope of AI assistance. Human contributors must review and understand submitted changes. Keep issues and pull request descriptions concise and relevant.
