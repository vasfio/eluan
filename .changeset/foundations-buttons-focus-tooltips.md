---
"@eluan/core": minor
"@eluan/tokens": minor
---

Foundations: button hierarchy and material, one focus standard, inverse tooltips, thinner dark surfaces.

**Breaking (visual and semantic)**

- **Button `secondary` changed meaning.** It used to be the neutral grey fill. It is now the old `outline` look coloured from the brand accent: the raised surface with an accent border and accent text, accent-tinted on hover and press. If you used `variant="secondary"` for the grey fill, move to `variant="tertiary"` (or `ghost`).
- **New Button `tertiary`.** A flat, soft accent tint with a faint accent border and accent text: quieter than `secondary`. The hierarchy is now `default` > `secondary` > `tertiary` > `ghost`.
- **Button `outline` is deprecated.** It still type-checks and renders exactly as `secondary`. Replace `variant="outline"` with `variant="secondary"`.
- **Button `dashed` is removed**, with no alias: `variant="dashed"` no longer type-checks or renders. Migration: use `variant="secondary"`, or `variant="tertiary"` for a quieter button.
- **Button `destructive` is now solid.** A full red fill with white text (`--destructive-solid-bg`, `-bg-hover`, `-bg-active`, `-fg`), as prominent as the primary button. It was a red tint, and its pressed state put red text on a dark red fill; every state is now legible.
- **Tooltips are inverse.** `Tooltip` content is a dark note with light text in light and dim modes and a light note with dark text in dark mode. New `--container-fg-inverse`; `--container-bg-inverse` is now `--foregrounds-primary` in every mode, and the border takes the fill.
- **Focus ring tokens.** Keyboard focus now comes from the theme's second accent, new theme token `--interactive-accent` (teal, Blue Chill 600, in `eluan`). `--interactive-border-focus` is derived from it in `styles.css` per mode (as set in light, mixed 15% toward black in dim, 40% toward white in dark) so it clears 3:1 on the card, the ground and a raised control, and falls back to `--action-primary-bg` when a theme sets `--interactive-accent: initial`. `--elevation-focus` is a 3px halo of `--interactive-border-focus` at 22%; a focused field's border also reads `--interactive-border-focus`. The focus colour is no longer set per mode in `modes.css`. Custom themes built on `eluan` inherit the teal ring unless they set `--interactive-accent`.

**Material**

- Filled and raised buttons share one material: a top-to-bottom sheen over the fill and one light `0 1px 2px` drop. `--elevation-control-solid-sheen` now runs from white 14% to black 8%; new `--elevation-control-sheen` (white 6% to black 4%) for raised buttons. Filled buttons cast `--elevation-control-solid` (a light on the top edge and the `0 1px 2px` drop); the accent glow is gone. `--elevation-control` drops its `0 4px 10px` ambient layer, so select triggers, tabs and segmented controls get the same lighter drop. The secondary and tertiary buttons tint from `--action-primary-bg` (`--action-secondary-*`, `--action-tertiary-*`).

**Dark surfaces**

- Dark mode's elevation is fainter so floating surfaces read as a thin sheet of paper: `--elevation-ring` 9% → 5%, `--elevation-ring-strong` 14% → 9%, `--elevation-highlight` 8% → 4%, `--elevation-key` 45% → 32%, `--elevation-ambient` 30% → 22%. Cards, hover cards, popovers, menus, dialogs and sheets follow without component changes.
