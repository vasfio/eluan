---
"@eluan/tokens": minor
"@eluan/core": minor
"@eluan/theme-generator": minor
---

**Breaking: every Button variant reads only its own `--action-*` tokens, named for it.** `default` reads `--action-primary-*`, `secondary` `--action-secondary-*`, `tertiary` `--action-tertiary-*`, `ghost` the new `--action-ghost-*`, `destructive` `--destructive-solid-*`. (The `dashed` variant is removed in this release: see `foundations-buttons-focus-tooltips.md`.) Every variant computes the same colours as before in light and dim, in every state. In dark, Secondary and Tertiary change on purpose (below); the other variants are unchanged.

| Variant | Tokens |
|---|---|
| `default` | `--action-primary-bg`, `-bg-hover`, `-bg-active`, `-fg`, `--action-primary-border` |
| `secondary` | `--action-secondary-fg`, `-border` (now read for the border; it is `--action-secondary-fg` by default), new `-bg` (the rest fill, which used to be `--interactive-bg-raised`), `-bg-hover`, `-bg-active`, new `-sheen` and `-shadow` (which used to be `--elevation-control-sheen` and `--elevation-control-solid`) |
| `tertiary` | `--action-tertiary-fg` (new meaning, below), `-bg`, `-bg-hover`, `-bg-active`, `-border`, `-border-hover`; the tints are laid over the new `--action-tertiary-bg-base`, which the component does not read |
| `ghost` | new: `--action-ghost-fg`, `--action-ghost-fg-hover` (`--foregrounds-primary`), `--action-ghost-bg-hover` (`--interactive-bg-hover`) |

`--action-neutral-*` stays: the Toast's cancel button reads it. The `--action-primary-*` state tokens no component reads (`-bg-selected`, `-bg-disabled`, `-bg-inverse`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse`) stay too, because `@eluan/theme-generator` themes set them.

**One name changed meaning.** If you read or set it, check it:

| Token | Was | Is now |
|---|---|---|
| `--action-tertiary-fg` | the Ghost button's ink, `--foregrounds-primary` | the Tertiary button's label: the accent mixed 45% toward `--foregrounds-primary`, the same colour as `--action-secondary-fg` but its own token, so a theme can set one without the other. For the Ghost ink, read `--action-ghost-fg` |

**Removed**, nothing read them (`pnpm lint` now flags them):

| Removed | Use instead |
|---|---|
| `--action-tertiary-fg-alt` | `--action-ghost-fg-hover` (the Ghost button's hover text) |
| `--action-secondary-bg-selected`, `-bg-disabled`, `-border-alt`, `-border-disabled`, `-border-inverse`, `-fg-alt`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse` | nothing: no Button state used them (disabled buttons fade with opacity) |
| `--action-tertiary-bg-alt`, `-bg-selected`, `-bg-disabled`, `-bg-inverse`, `-border-alt`, `-border-disabled`, `-border-inverse`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse` | nothing, as above |

**Visual change: in dark mode, Secondary and Tertiary take the surface they sit on, and Secondary is flat.** Both used to be built on the raised fill (`--interactive-bg-raised`, a step lighter than the page in dark), and Secondary had the raised sheen and drop. In dark, Secondary now has no fill at rest, no sheen and no drop: just its accent border and label, with the accent laid thinly over whatever is behind it on hover and press (the accent at 6% and 10%). Tertiary's tints (8%, 12%, 16%) are laid over the surface behind it too. On the page, a card, a dialog, a popover or a sheet, the two buttons take that surface's colour. Each variant has its own per-mode tokens in `styles.css`: `--action-secondary-bg` (Secondary's rest fill), `--action-secondary-sheen` and `--action-secondary-shadow` (Secondary's material), and `--action-tertiary-bg-base` (what Tertiary's tints are laid over). In light and dim they are `var(--interactive-bg-raised)`, `var(--elevation-control-sheen)` and `var(--elevation-control-solid)`, so those modes compute exactly the same styles as before. In dark they are `transparent` and `none`. Secondary keeps its border, label and press scale.

Measured in dark on the built-in theme: the WCAG contrast of the label on the tint over each surface, at rest / hover / pressed. Before, the buttons had their own fill, so the label did not depend on the surface; Secondary's figures were under its sheen at the top of the glyphs.

| Dark | Before | After: ground (`--backgrounds-page`) | After: card, dialog, popover, sheet (`--container-bg`) | After: `--container-bg-alt` panel (Banner) | After: `--backgrounds-tertiary` panel |
|---|---|---|---|---|---|
| Secondary label | 4.71 / 4.49 / 4.26:1 | 8.65 / 8.14 / 7.76:1 | 6.94 / 6.52 / 6.27:1 | 6.03 / 5.74 / 5.51:1 | 5.18 / 4.92 / 4.80:1 |
| Tertiary label | 4.73 / 4.50 / 5.59:1 | 7.97 / 7.59 / 7.18:1 | 6.37 / 6.11 / 5.82:1 | 5.59 / 5.36 / 5.13:1 | 4.87 / 4.67 / 4.52:1 |
| Tertiary tint vs the surface (ground and card) | 1.24–1.92:1 | 1.09 / 1.14 / 1.20:1 | 1.09 / 1.14 / 1.19:1 | 1.08 / 1.12 / 1.17:1 | 1.06 / 1.11 / 1.15:1 |
| Tertiary border vs the surface (ground and card) | 1.82–2.78:1 | 1.52 / 2.05 / 2.16:1 | 1.45 / 1.88 / 1.96:1 | 1.39 / 1.75 / 1.82:1 | 1.32 / 1.63 / 1.67:1 |

Every label clears 4.5:1 on these surfaces, where it used to fall under it inside the glyphs on Secondary's hover and press. The Tertiary pressed tint needs no darkening, so it is the next step of the tint after hover, as in light and dim. The surfaces get lighter from left to right, and the labels have less to spare on the lighter ones. On `--backgrounds-quaternary` (neutral 700, which no component uses as a surface) both labels measure about 3.2:1, so don't place these buttons on it in dark.

**`@eluan/theme-generator`**

- **Generated themes set `--interactive-accent`**, the focus colour's input, in every mode: the second accent when you give one, otherwise a colour derived from the first (its complement on the OKLCH wheel, moved out of the error red's way; a quiet blue for a grey accent). The generator picks the step of its ramp (`primitives.secondary`, now always present) whose focus ring, as `styles.css` derives it per mode, clears 3:1 on the card, the ground and a raised control in light, dim and dark, and reports it under "Focus". Generated themes used to inherit `eluan`'s teal.
- **Status colours keep their own hues.** Error, warning, success and info are anchored to fixed OKLCH hues (27, 75, 147, 255), step up to 16 degrees aside when the accent sits within 24 of one, and keep error and warning at least 44 degrees apart. Chroma is 90% of the accent's, but at least 0.14. A grey accent used to send all four to one blue, and a dark, greyish accent (`#2f3a40`) gave four near-identical colours. Status colours change for accents near a status hue (an orange accent's error is now a cooler red) and for low-chroma accents.
- **The model follows the current token meanings.** The contrast pass now checks the Secondary label (the accent mixed toward the ink) on the card, the ground, its rest fill (`action-secondary-bg`: the raised fill in light and dim; in dark, the surface it sits on, modelled as the lightest one a component uses, `--container-bg-alt`) and its hover and pressed tints over that fill; the Tertiary label on its tint at rest, hover and pressed (over the same base as Secondary's); the Ghost ink on the card, the ground and its hover fill; `--interactive-fg-selected` on the quiet selected row (`--interactive-bg-selected`; the accent fill of checks and switches is `--interactive-bg-active`); the tooltip text on `--container-bg-inverse`; the focus ring at 3:1; and the default and destructive labels on rest, hover and pressed. It used to model the Secondary and Tertiary tokens as neutral greys, the selected row as the accent and the inverse container as `--foregrounds-secondary`. An accent label that falls short (a light or a dark, greyish accent) is moved toward the ink and stated in every mode.
- Refs can now be a weighted OKLAB blend (`primary.500*55+neutral.800*45`, what a `color-mix()` gives) or a hex. New exports: `statusHues`, `autoSecondaryAccent`, `solveInteractiveAccent`, `focusRefs`, `parseBlend`, `blendRef`, `isBlendRef` and the status constants. The semantic map drops the secondary and tertiary tokens removed above and adds `interactive-bg-raised`, `action-secondary-bg`, `interactive-bg-inverse-hover`, `interactive-accent`, `interactive-border-focus`, `action-ghost-*` and `destructive-solid-*` (the last two, and the focus ring, are modelled only, not stated).
