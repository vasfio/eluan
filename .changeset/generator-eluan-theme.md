---
"@eluan/theme-generator": minor
---

A generated theme states a grey ramp, the accent as picked, and the status
and chart colours; the base theme builds the rest. Output changes for every
input, so regenerate and review.

**What a theme contains (breaking)**

- A theme states the grey ramp (`--color-neutral-0` to `--color-neutral-950`),
  the primary action, and the status and chart colours. Grey tokens such as
  `--container-bg`, `--interactive-fg` and the Outline, Ghost and Secondary
  button tokens are no longer in `createThemeOptions`, `customTheme.css` or
  `create-theme.json`: the base theme builds them from the ramp in every
  mode. Code that read them from the generated maps should use the new
  `compileResolvedTokens(semanticMap, primitives, mode)`.
- `semanticMap` still lists every token. Ones the theme leaves to the base
  carry `inherit: true` (also in `semantic.json`). If a contrast correction
  moves one, the theme states it in all three modes.
- `customTheme.extends` is `"eluan"`. Needs `@eluan/tokens` and `@eluan/core`
  with the `eluan` theme.

**Greys**

- The neutral ramp follows the shape of Eluan's concrete grey
  (`NEUTRAL_CURVE`): paper at 50, hairline at 100, ink at 800, dark ground at
  950. `neutral: "#909876"` with accent `#FF5100` reproduces the built-in
  theme.
- Grey refs can be a mix of two steps, written `neutral.600/700@65`, matching
  the `color-mix` the base modes use. `parseRef` and `resolveRef` read them.
- Outline and Ghost button text is ink, not the brand colour.
- `tooltip-bg`, `overlay-bg` and `focus-ring` are no longer in the map; the
  look sets them.

**Accent**

- Step 500 of the primary ramp is the colour as picked (`anchorCurve`), when
  its OKLCH lightness is between 0.45 and 0.90. The primary action uses 500,
  and 600 on hover, unchanged in light, dim and dark.
- Text on the accent is white down to 3:1; the report
  has a "Primary action text" section when that is under `minContrast`. A
  light accent gets the theme's ink instead, in every state of the button.

**Dim**

- `dimWarmth` and the `--dim-warmth` flag are removed, with `warmScale`,
  `DEFAULT_DIM_WARMTH` and `TEAK_HUE_CHROMA`. Dim uses the same grey ramp as
  light. The CLI accepts the flag with a warning and ignores it; remove
  `dimWarmth` from config objects passed to `generateTheme` (TypeScript
  will flag it).

**New exports**

`NEUTRAL_CURVE`, `ANCHOR_LIGHTNESS_RANGE`, `anchorCurve`, `pinAccentSteps`,
`ACCENT_PINNED_STEPS`, `parseRef`, `resolveRef`, `compileNeutralRamp`,
`compileResolvedTokens`, `emittedTokens`, and the `StepRef` and `MixRef`
types.
