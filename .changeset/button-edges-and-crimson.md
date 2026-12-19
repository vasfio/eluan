---
"@eluan/core": minor
"@eluan/tokens": minor
---

Button: a deeper red destructive, defined edges, a flat tertiary and a one-colour secondary.

**Breaking (visual)**

- **Destructive is a deeper red.** `--destructive-solid-bg`, `-bg-hover` and `-bg-active` move from Torch Red 600/700/700 to Torch Red 700/800/900 in every mode: the same hue as before (oklch 29, against the accent's 38), a step darker (lightness 0.54 against the accent's 0.67), so it is told apart from the blaze-orange primary by depth. White on it measures 5.6:1 at rest, 7.6:1 on hover and 9.8:1 pressed (Torch Red 600 was 4.1:1). It matches the destructive tints, text and borders (`--destructive-bg`, `--destructive-fg`, …), which are Torch Red as before.
- **Default and destructive draw a 1px edge** a step darker than the fill, under the sheen: new tokens `--action-primary-border` (`--action-primary-bg` mixed 18% toward black) and `--destructive-solid-border` (the same on `--destructive-solid-bg`). A theme can set either. The border is inside the box (border-box), so heights don't change and every size still lines up with Input and Select; text buttons gain the 2px of width the secondary button already had.
- **Tertiary is flat.** No sheen and no drop any more: the accent tint plus a 1px accent border at 24% (`--action-tertiary-border`), 40% on hover and press (`--action-tertiary-border-hover`). It still presses like every button.
- **Secondary's border is its label colour.** `--action-secondary-border` now resolves to `--action-secondary-fg` (the accent mixed 45% toward the ink), and the button reads `--action-secondary-fg` for both. It holds 4.5:1 or better on the card, the page, the raised fill and the hover and pressed tints in light, dim and dark (lowest: 4.62:1, pressed, dark). The border is darker than the old pure-accent border in light and dim and lighter in dark.
