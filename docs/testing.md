# Testing

Run everything with:

```powershell
bun install
bun run ci
```

`ci` runs the checks below in order and stops at the first failure.

| Command | What it does |
|---|---|
| `bun run format:check` | Prettier over the whole repository. Use `bun run format` to fix it. |
| `bun run typecheck` | Type checks every module and `lib/` against `host.d.ts`. |
| `bun run check` | Loads every module and validates its manifest and exports. Confirms that `index.json` and `docs/supported-devices.md` are current. |
| `bun run test` | Unit tests for `lib/`, rules every module must follow, and the comparison of calls described below. |

## What `check` verifies

- The id equals `<vendor>/<slug>` from the path, and the vendor matches the folder.
- The kind is one of the known kinds, and the grid, USB ids, conflicts and controls have the right shape.
- `render` exists, and `ledNames` and `ledPositions` have the same length.
- Ids are unique.

## What the rule tests verify

- No module uses the network, timers, `console` or process access, and imports only come from `lib/`.
- No module has a save to memory flag.
- Every file has a header comment that says where its code came from.

## Comparing calls

`bun run golden` runs every module against stand-ins for the host that record each call. It runs `init`, `render` and `shutdown` in two situations, one where the device stays silent and one where it answers with data, with a fixed clock and fixed random numbers. It stores a count and a hash of the calls for each step in `tests/golden.json` and fails when they change.

Use it when you change shared code or clean up a module. If the calls must change, for example because you fixed a bug, update the stored trace and explain why in the pull request:

```powershell
bun scripts/golden.mjs --update
```

## What the tests do not cover

The tests prove that nothing changed. They do not prove that a module works. Only a device on your desk does. Say in the pull request which device and firmware you tested, and what you did not try.
