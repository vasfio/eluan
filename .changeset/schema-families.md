---
"@eluan/tokens": minor
"@eluan/core": minor
---

**Breaking: every token is now in a schema family.** The tokens that sat outside the schema (`--control-*`, `--nav-*`, `--item-*`, `--shell-*`, `--tooltip-*`, `--overlay-*`, `--focus-*`, `--accent-*`, `--density-*`) are renamed into the families every other token uses: `--backgrounds-*`, `--container-*`, `--interactive-*`, `--action-*`, `--destructive-*`, `--spacing-*` and `--elevation-*`. Nothing is kept under the old names. It is a rename, not a restyle: every component computes the same colours, borders and shadows in light, dim and dark as before.

`styles.css` still declares the tokens that are built from other tokens (the raised and recessed control fills, the accent tints of the secondary and tertiary buttons, the focus colour), but they are ordinary schema tokens now, not a separate "look" layer. `pnpm lint` runs a new token lint (`scripts/lint-tokens.mjs`) that fails on any custom property outside the schema, on reads of tokens nothing defines, and on the old names below.

| Old | New |
|---|---|
| `--shell-ground` | `--backgrounds-page` |
| `--overlay-bg` | `--backgrounds-overlay` |
| `--tooltip-bg` | `--container-bg-inverse` |
| `--tooltip-fg` | `--container-fg-inverse` |
| `--nav-active-bg` | `--interactive-bg-current` |
| `--nav-active-shadow` | removed (it was `none`) |
| `--item-selected-bg` | `--interactive-bg-selected` |
| `--item-selected-fg` | `--interactive-fg-selected` |
| `--control-bg` | `--interactive-bg-raised` |
| `--control-bg-hover` | `--interactive-bg-raised-hover` |
| `--control-thumb-bg` | `--interactive-bg-thumb` |
| `--control-well-bg` | `--interactive-bg-well` |
| `--control-well-fg` | `--interactive-fg-well` |
| `--control-field-bg` | `--interactive-bg-field` |
| `--control-field-border` | `--interactive-border-field` |
| `--focus-ring` | `--interactive-border-focus` |
| `--control-focus-border` | `--interactive-border-focus` (it was an alias of `--focus-ring`) |
| `--focus-ring-mix` | `--interactive-border-focus-mix` |
| `--accent-secondary` | `--interactive-accent` |
| `--control-primary-border` | `--action-primary-border` |
| `--control-destructive-border` | `--destructive-solid-border` |
| `--control-accent-fg` | `--action-secondary-fg` |
| `--control-accent-border` | `--action-secondary-border` |
| `--control-accent-bg-hover` | `--action-secondary-bg-hover` |
| `--control-accent-bg-active` | `--action-secondary-bg-active` |
| `--control-accent-tint` | `--action-tertiary-bg` |
| `--control-accent-tint-hover` | `--action-tertiary-bg-hover` |
| `--control-accent-tint-active` | `--action-tertiary-bg-active` |
| `--control-accent-tint-border` | `--action-tertiary-border` |
| `--control-accent-tint-border-hover` | `--action-tertiary-border-hover` |
| `--control-shadow` | `--elevation-control` |
| `--control-sheen` | `--elevation-control-sheen` |
| `--control-solid-shadow` | `--elevation-control-solid` |
| `--control-solid-sheen` | `--elevation-control-solid-sheen` |
| `--control-thumb-shadow` | `--elevation-thumb` |
| `--control-well-shadow` | `--elevation-well` |
| `--control-field-shadow` | `--elevation-field` |
| `--control-focus-ring` | `--elevation-focus` |
| `--density-step` | `--spacing-density-step` |

Most old names were aliases of an `--elevation-*` token, which you can now read directly.

**Six of the new names already existed with a different value.** If you read or set one of these, check it:

| Token | Was | Is now |
|---|---|---|
| `--interactive-bg-selected`, `--interactive-fg-selected` | the accent fill and its text (switches, checks, radios, the chosen calendar day) | the quiet selected row (was `--item-selected-*`). For the accent, read `--interactive-bg-active` / `--interactive-fg-active`, which have the same value the old names had |
| `--container-bg-inverse` | `--foregrounds-secondary` (only the Stepper's completed-step hover read it) | the tooltip's inverse fill, `--foregrounds-primary` (was `--tooltip-bg`). The Stepper hover now reads the new `--interactive-bg-inverse-hover` (`--foregrounds-secondary`) |
| `--action-secondary-fg`, `--action-secondary-border`, `--action-secondary-bg-hover`, `--action-secondary-bg-active` | neutral greys, read only by the `dashed` Button in 0.8.0 | the accent-tinted Secondary button (were `--control-accent-*`). The `dashed` Button is removed in this release (see `foundations-buttons-focus-tooltips.md`) |
| `--action-tertiary-bg`, `--action-tertiary-bg-hover`, `--action-tertiary-bg-active`, `--action-tertiary-border` | neutral greys no component read | the Tertiary button's accent tint (were `--control-accent-tint*`). `--action-tertiary-fg` is re-valued as well (now the Tertiary label) and the Ghost button reads `--action-ghost-*`: see `action-variant-tokens.md` |

`--container-fg-inverse` keeps its value but is now declared per mode in `modes.css`, next to `--container-bg-inverse`.

New token: `--interactive-bg-inverse-hover` (above).

To migrate, replace each old name with its new one, matching whole names (so `--control-bg` does not match inside `--control-bg-hover`), then check any use of the six re-valued names. The `eluan` CLI no longer flags `--backgrounds-page` and `--backgrounds-overlay` as mode-layer tokens.
