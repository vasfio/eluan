---
"@eluan/theme-generator": minor
---

Choose the colour the greys are tinted toward, and how strongly.

- `neutral`: a hex, or `"none"` for pure grey. The greys take its hue instead
  of the first accent's, so a theme can pair, say, an orange accent with
  olive greys. With no `neutralTint`, the ramp matches the colour's own
  strength.
- `neutralTint`: tint strength from 0 (pure grey) to 1 (peak chroma 0.06,
  exported as `MAX_NEUTRAL_CHROMA`). Alone, it tints toward the first accent.
- With neither set, `neutralTintRatio` applies: a faint tint of the first
  accent.
- New exports: `generateTintedNeutralScale`, `generateNeutralScale`,
  `validateNeutral`, `MAX_NEUTRAL_CHROMA`.

**CLI: `--neutral-tint` changes meaning.** It now takes the 0–1 strength and
rejects values outside that range. The old ratio moved to
`--neutral-tint-ratio` (default 0.04). `--neutral <hex|none>` is new. A
script that passed `--neutral-tint 0.04` still runs but gives a slightly
different, fainter tint; switch it to `--neutral-tint-ratio 0.04` to keep
the old output. Config files using `neutralTintRatio` are unaffected.
