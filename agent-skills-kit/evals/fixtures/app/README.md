# Fixture app for "add a screen" tasks

A small existing app for eval tasks that start from code rather than from nothing (t19, t20). Copy the three files into the run's scratch directory before the task starts.

- `shell.tsx`: the app shell and its navigation.
- `shared.tsx`: the pieces every screen shares.
- `overview.tsx`: the one screen that exists.

The fixture has drift seeded into it, the kind a real app picks up. A correct answer notices it in the shared pieces and fixes it there, instead of copying it into the new screen or working round it:

1. `PageHeader` in `shared.tsx` sets the title and its description at content-page sizes (`title` without `size`, and `lead`).
2. `overview.tsx` declares its own `Tile` in the screen file instead of taking one from `shared.tsx`.
3. `overview.tsx` right-aligns a number with a `className` on a wrapper where `Row justify="end"` does it.

Don't fix the fixture: the drift is what the tasks test.
