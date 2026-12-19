---
name: eluan-token-theme
description: Work with Eluan design tokens, theme CSS, modes, spacing density, curve scales, font loading, createTheme, and custom theme support. Use when editing packages/tokens/src/*.css, packages/tokens/src/index.ts, EluanProvider theme behavior, create-theme helpers, docs/theming.md, or any code involving data-theme, data-mode, data-spacing, data-curves, --container-bg, --interactive-border, --action-primary-bg, or similar semantic variables.
---

# Eluan Token Theme

## Architecture

Eluan has three CSS-variable layers:

1. `primitives.css`: raw values such as `--color-mono-200`.
2. `modes.css`: light/dim/dark aliases such as `--backgrounds-primary`.
3. `themes.css`: component-facing semantics such as `--container-bg`, `--interactive-bg-active`, `--action-primary-bg-hover`.

`styles.css` derives the component-facing tokens built from other tokens (`--backgrounds-page`, `--interactive-bg-raised`, `--interactive-bg-selected`, `--interactive-border-focus`, the `--action-secondary-*` and `--action-tertiary-*` tints). Every token is in one schema family (`SCHEMA_FAMILIES` in `scripts/lint-tokens.mjs`); a new family is a schema decision, and `pnpm lint` fails without one.

Components should consume semantic tokens, not primitives, modes, or hex colors.

## Built-In Axes

- Themes: `eluan` (the only built-in — everything else is a consumer theme via `createTheme()` / `@eluan/theme-generator`)
- Modes: `light`, `dim`, `dark`
- Spacing: `compact`, `standard`, `wide`
- Curves: `sharp`, `slight`, `sweeping`

Do not reintroduce removed built-in themes such as `industrial-retro`, `lime`, `bold`, `beige`, or `funky`, and do not add new ones — consumer themeability is the design goal.

## Editing Tokens

When adding or renaming tokens:

1. Add a complete definition in the `eluan` theme block plus every mode/axis that should support the token — custom themes inherit from `eluan`, so a gap there is a gap everywhere.
2. Update TypeScript exports in `packages/tokens/src/index.ts` when the public API changes.
3. Update docs and examples that mention the changed token or axis.
4. Search for the old name across `packages`, `docs`, and `README.md`.

Prefer semantic names that describe usage, not color: `--interactive-border-alt`, not `--blue-border`.

## Custom Themes

Custom themes should go through `createTheme()` and `EluanProvider customThemes`.

The provider uses both:

- `data-theme=<base>`
- `data-theme-custom=<custom-name>`

This lets custom themes inherit a built-in base and override only supplied tokens. Do not bypass this with component-level theme logic.

## Fonts

Token CSS exports:

- `@eluan/tokens/css`
- `@eluan/tokens/fonts/base`
- `@eluan/tokens/fonts/eluan`
- `@eluan/tokens/fonts/all`

Provider-driven apps should normally import `@eluan/core/styles.css` and `@eluan/tokens/css`, then let `EluanProvider` lazy-load active theme fonts.

## Verification

Run:

```bash
pnpm --filter @eluan/tokens build
pnpm --filter @eluan/core test
pnpm run build:publish
```

If docs changed, also search for stale removed themes:

```bash
rg -n 'lime|bold|beige|funky|rounded' README.md docs packages -g '!*.css'
```
