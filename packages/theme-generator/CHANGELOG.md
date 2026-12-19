# @eluan/theme-generator

## 0.6.0

### Minor Changes

- 3d1fd76: **Breaking: every Button variant reads only its own `--action-*` tokens, named for it.** `default` reads `--action-primary-*`, `secondary` `--action-secondary-*`, `tertiary` `--action-tertiary-*`, `ghost` the new `--action-ghost-*`, `destructive` `--destructive-solid-*`. (The `dashed` variant is removed in this release: see `foundations-buttons-focus-tooltips.md`.) Every variant computes the same colours as before in light and dim, in every state. In dark, Secondary and Tertiary change on purpose (below); the other variants are unchanged.

  | Variant     | Tokens                                                                                                                                                                                                                                                                                                              |
  | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `default`   | `--action-primary-bg`, `-bg-hover`, `-bg-active`, `-fg`, `--action-primary-border`                                                                                                                                                                                                                                  |
  | `secondary` | `--action-secondary-fg`, `-border` (now read for the border; it is `--action-secondary-fg` by default), new `-bg` (the rest fill, which used to be `--interactive-bg-raised`), `-bg-hover`, `-bg-active`, new `-sheen` and `-shadow` (which used to be `--elevation-control-sheen` and `--elevation-control-solid`) |
  | `tertiary`  | `--action-tertiary-fg` (new meaning, below), `-bg`, `-bg-hover`, `-bg-active`, `-border`, `-border-hover`; the tints are laid over the new `--action-tertiary-bg-base`, which the component does not read                                                                                                           |
  | `ghost`     | new: `--action-ghost-fg`, `--action-ghost-fg-hover` (`--foregrounds-primary`), `--action-ghost-bg-hover` (`--interactive-bg-hover`)                                                                                                                                                                                 |

  `--action-neutral-*` stays: the Toast's cancel button reads it. The `--action-primary-*` state tokens no component reads (`-bg-selected`, `-bg-disabled`, `-bg-inverse`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse`) stay too, because `@eluan/theme-generator` themes set them.

  **One name changed meaning.** If you read or set it, check it:

  | Token                  | Was                                             | Is now                                                                                                                                                                                                                                |
  | ---------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `--action-tertiary-fg` | the Ghost button's ink, `--foregrounds-primary` | the Tertiary button's label: the accent mixed 45% toward `--foregrounds-primary`, the same colour as `--action-secondary-fg` but its own token, so a theme can set one without the other. For the Ghost ink, read `--action-ghost-fg` |

  **Removed**, nothing read them (`pnpm lint` now flags them):

  | Removed                                                                                                                                                                                      | Use instead                                                             |
  | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
  | `--action-tertiary-fg-alt`                                                                                                                                                                   | `--action-ghost-fg-hover` (the Ghost button's hover text)               |
  | `--action-secondary-bg-selected`, `-bg-disabled`, `-border-alt`, `-border-disabled`, `-border-inverse`, `-fg-alt`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse`               | nothing: no Button state used them (disabled buttons fade with opacity) |
  | `--action-tertiary-bg-alt`, `-bg-selected`, `-bg-disabled`, `-bg-inverse`, `-border-alt`, `-border-disabled`, `-border-inverse`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse` | nothing, as above                                                       |

  **Visual change: in dark mode, Secondary and Tertiary take the surface they sit on, and Secondary is flat.** Both used to be built on the raised fill (`--interactive-bg-raised`, a step lighter than the page in dark), and Secondary had the raised sheen and drop. In dark, Secondary now has no fill at rest, no sheen and no drop: just its accent border and label, with the accent laid thinly over whatever is behind it on hover and press (the accent at 6% and 10%). Tertiary's tints (8%, 12%, 16%) are laid over the surface behind it too. On the page, a card, a dialog, a popover or a sheet, the two buttons take that surface's colour. Each variant has its own per-mode tokens in `styles.css`: `--action-secondary-bg` (Secondary's rest fill), `--action-secondary-sheen` and `--action-secondary-shadow` (Secondary's material), and `--action-tertiary-bg-base` (what Tertiary's tints are laid over). In light and dim they are `var(--interactive-bg-raised)`, `var(--elevation-control-sheen)` and `var(--elevation-control-solid)`, so those modes compute exactly the same styles as before. In dark they are `transparent` and `none`. Secondary keeps its border, label and press scale.

  Measured in dark on the built-in theme: the WCAG contrast of the label on the tint over each surface, at rest / hover / pressed. Before, the buttons had their own fill, so the label did not depend on the surface; Secondary's figures were under its sheen at the top of the glyphs.

  | Dark                                             | Before               | After: ground (`--backgrounds-page`) | After: card, dialog, popover, sheet (`--container-bg`) | After: `--container-bg-alt` panel (Banner) | After: `--backgrounds-tertiary` panel |
  | ------------------------------------------------ | -------------------- | ------------------------------------ | ------------------------------------------------------ | ------------------------------------------ | ------------------------------------- |
  | Secondary label                                  | 4.71 / 4.49 / 4.26:1 | 8.65 / 8.14 / 7.76:1                 | 6.94 / 6.52 / 6.27:1                                   | 6.03 / 5.74 / 5.51:1                       | 5.18 / 4.92 / 4.80:1                  |
  | Tertiary label                                   | 4.73 / 4.50 / 5.59:1 | 7.97 / 7.59 / 7.18:1                 | 6.37 / 6.11 / 5.82:1                                   | 5.59 / 5.36 / 5.13:1                       | 4.87 / 4.67 / 4.52:1                  |
  | Tertiary tint vs the surface (ground and card)   | 1.24–1.92:1          | 1.09 / 1.14 / 1.20:1                 | 1.09 / 1.14 / 1.19:1                                   | 1.08 / 1.12 / 1.17:1                       | 1.06 / 1.11 / 1.15:1                  |
  | Tertiary border vs the surface (ground and card) | 1.82–2.78:1          | 1.52 / 2.05 / 2.16:1                 | 1.45 / 1.88 / 1.96:1                                   | 1.39 / 1.75 / 1.82:1                       | 1.32 / 1.63 / 1.67:1                  |

  Every label clears 4.5:1 on these surfaces, where it used to fall under it inside the glyphs on Secondary's hover and press. The Tertiary pressed tint needs no darkening, so it is the next step of the tint after hover, as in light and dim. The surfaces get lighter from left to right, and the labels have less to spare on the lighter ones. On `--backgrounds-quaternary` (neutral 700, which no component uses as a surface) both labels measure about 3.2:1, so don't place these buttons on it in dark.

  **`@eluan/theme-generator`**

  - **Generated themes set `--interactive-accent`**, the focus colour's input, in every mode: the second accent when you give one, otherwise a colour derived from the first (its complement on the OKLCH wheel, moved out of the error red's way; a quiet blue for a grey accent). The generator picks the step of its ramp (`primitives.secondary`, now always present) whose focus ring, as `styles.css` derives it per mode, clears 3:1 on the card, the ground and a raised control in light, dim and dark, and reports it under "Focus". Generated themes used to inherit `eluan`'s teal.
  - **Status colours keep their own hues.** Error, warning, success and info are anchored to fixed OKLCH hues (27, 75, 147, 255), step up to 16 degrees aside when the accent sits within 24 of one, and keep error and warning at least 44 degrees apart. Chroma is 90% of the accent's, but at least 0.14. A grey accent used to send all four to one blue, and a dark, greyish accent (`#2f3a40`) gave four near-identical colours. Status colours change for accents near a status hue (an orange accent's error is now a cooler red) and for low-chroma accents.
  - **The model follows the current token meanings.** The contrast pass now checks the Secondary label (the accent mixed toward the ink) on the card, the ground, its rest fill (`action-secondary-bg`: the raised fill in light and dim; in dark, the surface it sits on, modelled as the lightest one a component uses, `--container-bg-alt`) and its hover and pressed tints over that fill; the Tertiary label on its tint at rest, hover and pressed (over the same base as Secondary's); the Ghost ink on the card, the ground and its hover fill; `--interactive-fg-selected` on the quiet selected row (`--interactive-bg-selected`; the accent fill of checks and switches is `--interactive-bg-active`); the tooltip text on `--container-bg-inverse`; the focus ring at 3:1; and the default and destructive labels on rest, hover and pressed. It used to model the Secondary and Tertiary tokens as neutral greys, the selected row as the accent and the inverse container as `--foregrounds-secondary`. An accent label that falls short (a light or a dark, greyish accent) is moved toward the ink and stated in every mode.
  - Refs can now be a weighted OKLAB blend (`primary.500*55+neutral.800*45`, what a `color-mix()` gives) or a hex. New exports: `statusHues`, `autoSecondaryAccent`, `solveInteractiveAccent`, `focusRefs`, `parseBlend`, `blendRef`, `isBlendRef` and the status constants. The semantic map drops the secondary and tertiary tokens removed above and adds `interactive-bg-raised`, `action-secondary-bg`, `interactive-bg-inverse-hover`, `interactive-accent`, `interactive-border-focus`, `action-ghost-*` and `destructive-solid-*` (the last two, and the focus ring, are modelled only, not stated).

## 0.5.2

### Patch Changes

- 54e2bc4: `minContrast` and `neutralTintRatio` are optional in `generateTheme`, defaulting to 4.5 and 0.04 (the CLI's defaults, now exported as `DEFAULT_MIN_CONTRAST` and `DEFAULT_NEUTRAL_TINT_RATIO`). Leaving `minContrast` out used to fail every contrast check silently and turn all checked text black or white. A config that omits them gives the same theme and input hash as one that passes the defaults. A `minContrast` outside 1 to 21, or not a finite number, now throws.
- 3cb8d7e: The README and the `css.theme` type docs say that `css.theme` must be applied at the root element: nested, only the ramp-built greys follow it, and `--container-*` and `--interactive-*` keep the root theme's values. The README also notes that `createThemeTokens` is the same object as `createThemeOptions.tokens`.

## 0.5.1

### Patch Changes

- 4985a24: Tinted greys keep their tint where two of them are mixed. The tokens mixed colours with `color-mix(in oklch, …)`, and a browser drops the hue of a low-chroma colour given as hex in that space, so a generated theme's dark hairlines, dim surfaces and quiet fills drifted toward pink. Every mix is now `color-mix(in oklab, …)`, and the generator resolves mixes the same way. The built-in theme looks the same.

## 0.5.0

### Minor Changes

- a8e3923: A generated theme states a grey ramp, the accent as picked, and the status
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
    (`NEUTRAL_CURVE`): paper at 50, hairline at 100, ink at 800, dark ground at 950. `neutral: "#909876"` with accent `#FF5100` reproduces the built-in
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

- a8e3923: Choose the colour the greys are tinted toward, and how strongly.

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

## 0.4.0

### Minor Changes

- eae2cd3: New `--action-neutral-bg`, `--action-neutral-bg-hover` and `--action-neutral-fg`
  theme tokens for the Secondary button, which was the last component reading
  the grey aliases directly. `minimal` points them at `--backgrounds-tertiary`,
  `--backgrounds-quaternary` and `--foregrounds-primary`, so the button looks the
  same. Generated themes set them on the same steps and check the text against
  both fills; at a 7:1 floor that moves dim Secondary text to black, since the
  hover fill only reached 6.55:1 before.
- 3a1ae54: Generated themes get their own dim mode: light mode toned down, built the way
  `minimal`'s dim is.

  Every semantic token resolves one step deeper on its ramp than in light, against
  `primitivesDim`: colour ramps keep `dimChroma` of their light-mode chroma
  (default 0.8, 0.5–1) and the greys take the hue and chroma of `minimal`'s warm teak ramp by
  `dimWarmth` (default 1; 0 keeps the brand-tinted greys). Dim gets its own
  contrast pass and appears everywhere dark does: `customTheme`,
  `createThemeOptions.modes.dim`, `css.dimMode`, a dim block in `css.theme`,
  `semantic.json` and the preview. Semantic entries take an optional `dim` ref.
  The CLI adds `--dim-chroma` and `--dim-warmth`. Light and dark output are
  unchanged.

- 49fceb3: Generated themes work in light and dark mode, with brighter dark colours.

  `createTheme()` takes per-mode overrides: `createTheme({ name, tokens, modes: { dark } })`
  adds a `[data-theme-custom][data-mode]` rule per mode, so a custom theme can
  carry its own dark values instead of reusing its light ones.

  `generateTheme()` returns the theme ready to use in both modes:
  `customTheme` goes straight into `<EluanProvider customThemes>`, and
  `createThemeOptions` (`{ tokens, modes: { dark } }`) spreads into
  `createTheme()`. Both layer on `minimal`, keeping its fonts.
  The CLI writes them as `custom-theme.css` and `create-theme.json`.

  Dark mode now resolves against a lifted copy of the colour ramps
  (`primitivesDark`): a new `darkLift` option (default 0.08, 0 turns it off,
  `--dark-lift` on the CLI) raises OKLCH lightness on the mid steps so accents
  and status colours stay vivid on a dark ground. Contrast is still checked for
  every pair in both modes; light-mode output is unchanged.

- 71e59ea: Generated themes set the base grey aliases (`--backgrounds-primary` …
  `-quinary`, `--foregrounds-primary` … `-quinary`) in every mode, so CSS that
  reads them follows the theme instead of showing `minimal`'s greys (teak in dim,
  whatever `dimWarmth` said). The aliases are semantic map entries, so they
  appear in `customTheme`, `createThemeOptions`, `css.theme`, `semantic.json` and
  the preview, and the text ones are contrast-checked. Output for existing tokens
  is unchanged.
- fa1c852: Ghost button text clears 4.5:1 on panels in dim mode.

  In `minimal`, `--action-tertiary-fg` (Ghost and Toast cancel text) is now
  declared per mode in modes.css: `--mono-background` in light and dark as before,
  `--foregrounds-tertiary` (teak-800) in dim instead of teak-700, which was 4.36:1
  on the panel ground. It's now 6.79:1 on the page and 6.19:1 on the panel.

  In the theme generator, a semantic entry's `contrastAgainst` can list several
  grounds, and the hardest decides. `action-tertiary-fg` is checked against both
  `action-tertiary-bg` and `action-tertiary-bg-alt`, so in generated themes dim
  Ghost text moves one step deeper (3.95–4.46:1 on the panel before, 5.57–6.31:1
  now). `contrastAgainst` in `semantic.json` can therefore be an array;
  `contrastGrounds()` reads it as a list. Light and dark output are unchanged at
  the default floor.

- ae80725: `--interactive-fg-alt` is held to the text floor. It carries placeholders,
  unselected tabs and segments, and the descriptions in Card, Dialog and Sheet,
  but was only checked at 3:1 against the input ground and kept there under a
  stricter floor. It is now checked against the page and panel grounds
  (`interactive-bg`, `interactive-bg-alt`, `container-bg`, `container-bg-alt`) at
  4.5:1 or the config's `minContrast`, whichever is higher. At the default 4.5
  nothing changes (every theme already clears it, 4.86:1 at worst); at 7:1 it
  moves two steps darker in light, matching `--container-fg-alt`, and one step
  in dim and dark.

### Patch Changes

- 7e4814f: Dark scrim behind Dialog and Sheet in dark mode.

  The Dialog and Sheet overlays painted `--container-fg` at 0.8 opacity. That
  token is near-white in dark mode, so opening a dialog washed the page out light
  behind a dark panel. Both overlays now read a new mode-aware `--overlay-bg`
  token: light and dim keep `--foregrounds-primary` (unchanged), and dark resolves
  to `--backgrounds-tertiary`, the darkest step of the neutral ramp.
  `@eluan/theme-generator` emits the token for generated themes (`neutral.950` in
  both modes).

- 1da7431: Visible keyboard focus everywhere, from a new `--focus-ring` token.

  Every focus outline read `--interactive-border`, a pale grey that measured
  1.26:1 on white and 1.31:1 in dark mode, so keyboard focus was effectively
  invisible across the library. A new mode-aware `--focus-ring` token clears 3:1
  on every page and panel ground in light, dim and dark, and stays distinct from
  the pressed fill. All focus outlines and box-shadow rings now use it; focused
  fields darken their border instead of fading it; Badge and MultiSelect remove
  buttons gained the focus ring they suppressed; Banner's dismiss button rings
  in the banner's text colour. `@eluan/theme-generator` emits `--focus-ring` for
  generated themes, contrast-checked at 3:1.

- addd646: Contrast corrections move a foreground to the nearest step that passes instead
  of the end of its ramp. Brand-coloured action text (`action-secondary-fg`, the
  Outline button label, and `action-tertiary-fg`, the Ghost label and Toast's
  cancel action) used to jump from `primary.500` to `primary.950` in light mode,
  about 17:1 and effectively black; it now lands on `primary.600` (5.3–6.2:1
  across tested accents) and keeps the brand colour. At the default 4.5 floor
  nothing else changes; at stricter floors other corrected tokens also stop at
  the nearest passing step.
- 286e3a7: Outline button text clears 4.5:1 on panels in dim mode, the same fix Ghost text
  got.

  In `minimal`, `--action-secondary-fg` moves to modes.css beside
  `--action-tertiary-fg`: `--mono-background` in light and dark as before,
  `--foregrounds-tertiary` (teak-800) in dim instead of teak-700 (4.36:1 on the
  panel before, 6.19:1 now). The Outline border keeps teak-700.

  The theme generator checks `action-secondary-fg` against both `container-bg`
  and `container-bg-alt`, so in generated themes dim Outline text moves one step
  deeper (3.95–4.47:1 on the panel before, 5.57–6.31:1 now). Light and dark
  output are unchanged at the default floor.

- e6eace1: Readable destructive and positive text, and visible validation focus rings.

  `--destructive-fg` and `--positive-fg` now point one primitive step darker in
  light and dim mode, so text on the tinted Banner fill clears 4.5:1 (it was
  3.15–3.28:1 in light). `@eluan/theme-generator` checks both tokens against the
  tint for generated themes. Input's `validationTone="positive"` and
  `"destructive"` focus outlines ring in their tone colour instead of the pale
  tint they used before.

## 0.3.1

### Patch Changes

- 95dbf92: Form and overlay polish.

  - **Fieldset**: `FieldsetLegend` now sits one typeset step above `Label`
    (`--font-size-base` instead of `--font-size-sm`), and its trailing margin drops
    from `--spacing-lg` to `--spacing-xs` so a `FieldsetDescription` follows the
    legend instead of floating between it and the field group.
  - **InputOTP**: focus now matches `Input` — a 1px `--interactive-border` outline
    at `1px` offset plus a matching border colour, replacing the doubled
    box-shadow ring. `InputOTPSlot`'s active state uses the same treatment, so both
    the default and slot variants read as a focused `Input`.
  - **Tooltip**: new mode-aware `--tooltip-bg` token. Light and dim resolve to
    `--backgrounds-primary` (unchanged); dark resolves to `--backgrounds-tertiary`,
    the same value `--container-border` carries, so the tooltip's border disappears
    against its own background instead of ringing it. `@eluan/theme-generator`
    emits the token for generated themes.
  - **TreeView**: leaf rows render an aria-hidden spacer the width of the chevron,
    so icons at the same depth share a column. Indentation is token-based —
    `calc(var(--size-xxs) + var(--spacing-sm))` per level over a `--spacing-sm`
    base — which keeps a child's icon under its parent's label at every spacing
    density. `indentSize` still overrides it with raw px when passed explicitly.
  - **SearchInput**: grouped autocomplete headings are no longer uppercase and drop
    the tracking that went with the caps; groups after the first gain a
    `--spacing-xs` top margin to separate them from the group above.

## 0.3.0

### Minor Changes

- 1820a77: Make `GeneratorConfig.minContrast` a real floor. Previously a per-entry `minContrast` in the semantic map always replaced the config value, so raising the config to 7 (AAA) silently did nothing for any pairing that declared its own minimum — the config was effectively inert. Per-entry values now raise the floor but never lower it.

  Entries that deliberately target a lower WCAG tier can opt out with the new `SemanticEntry.allowBelowDefault` flag: `interactive-fg-alt` uses it to stay at the 3:1 large-text/UI tier even under an AAA floor, and the flag is passed through to the compiled tokens JSON so downstream tools can mirror the semantics.

## 0.2.0

### Minor Changes

- 6858c0c: Make the programmatic entry point browser-safe. `@eluan/theme-generator` can now be imported in a client component and used to generate themes live from user-picked accents — no bundler shims, no Node polyfills.

  The only Node dependency in the public entry was `node:crypto`, used by `computeInputHash`. It is now a small pure-JS FNV-1a (64-bit) hash over the same canonicalized input. Everything else was already pure color math; the `eluan-theme` CLI is unchanged and remains the only part that touches the filesystem.

  **Fingerprint format change**

  `computeInputHash` still takes the same argument and still returns a deterministic 12-character lowercase hex string, but the _value_ changes: it was the first 12 hex characters of a SHA-256 digest, and is now the high 48 bits of an FNV-1a digest. The same fingerprint appears in the `/* Input hash: … */` header of generated `theme.css` and in the generation report, so regenerating a theme with an unchanged config will produce a different hash than it did on `0.1.x`. Nothing else about the generated output changes.

  This hash is a cache-busting fingerprint, never a security primitive — FNV-1a is not collision resistant, and the doc comment now says so.

  **Also in this release**

  - New `check:browser` script bundles the built entry with `esbuild --platform=browser`, failing on any Node built-in. It runs in CI, so the browser-safety guarantee is enforced rather than asserted.
  - `sideEffects` is declared (the entry and everything it reaches are side-effect free; the self-executing CLI bin is listed as the exception), so bundlers can tree-shake unused helpers.
  - Package description and keywords broadened to cover the library use, not just the CLI.

  No API changes: every export keeps its name, signature, and behavior.

## 0.1.0

### Minor Changes

- f9fd64d: Initial public release of the Eluan design system under the `@eluan` npm scope.
