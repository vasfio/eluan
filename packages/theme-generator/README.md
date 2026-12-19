# @eluan/theme-generator

CLI and library that generates an [Eluan](https://github.com/vasfio/eluan) theme from one to three accent colours and a grey: a tinted grey ramp, the accent as picked, and status and chart colours for light, dim and dark mode. Contrast is checked (and auto-corrected) against a configurable minimum ratio, so generated themes are WCAG-aware out of the box.

The programmatic entry point (`@eluan/theme-generator`) is pure color math with no Node built-ins, so it runs in the browser as well as in Node. Only the `eluan-theme` binary touches the filesystem.

## Install

```bash
pnpm add -D @eluan/theme-generator
# or run without installing:
pnpm dlx @eluan/theme-generator generate --accent "#FF4A2C"
```

## CLI

The package exposes an `eluan-theme` binary.

```bash
# One or more accent colors (repeat --accent, up to 3)
eluan-theme generate --accent "#FF4A2C" --accent "#0F3D3E" --name ocean --out ./tokens

# Interactive mode (prompts for the values)
eluan-theme generate
```

Options:

| Flag | Default | Description |
|---|---|---|
| `--accent <hex>` | — | Accent color; repeat the flag for up to 3 |
| `--name <string>` | `custom` | Theme name |
| `--out <dir>` | `./tokens` | Output directory |
| `--min-contrast <num>` | `4.5` | Minimum contrast ratio to enforce |
| `--neutral <hex\|none>` | first accent | Colour the greys are tinted toward. `none` gives pure grey |
| `--neutral-tint <num>` | — | Tint strength, `0` (pure grey) to `1` (strongest). Without it, a `--neutral` colour keeps its own strength |
| `--neutral-tint-ratio <num>` | `0.04` | The older control: share of the accent's chroma, capped low. Used only when neither flag above is set |
| `--dark-lift <num>` | `0.08` | OKLCH lightness added to dark-mode colours, 0–0.2 |
| `--dim-chroma <num>` | `0.8` | Share of chroma dim-mode colours keep, 0.5–1 |
| `--config <path>` | — | Path to a JSON config file |

You can also drop a `eluan-theme.config.json` in your project root; CLI flags override its values.

```json
{ "name": "ocean", "accents": ["#FF4A2C"], "outDir": "./tokens" }
```

The generator writes primitive + semantic token JSON, theme CSS, a smoke-test preview HTML you can open to eyeball the result, and the two files for applying the theme in every mode: `custom-theme.css` (register it like a `createTheme()` result) and `create-theme.json` (`{ name, tokens, modes }` for `createTheme()`).

## Programmatic API

```ts
import { generateTheme } from "@eluan/theme-generator"

const result = generateTheme({
  accents: ["#FF4A2C"],       // 1–3 hex accents
  themeName: "ocean",
  minContrast: 4.5,           // optional; contrast floor, 1–21 (default 4.5, WCAG AA)
  neutralTintRatio: 0.04,     // optional; grey tint as a share of the accent's chroma (default 0.04)
  darkLift: 0.08,             // optional; brighter dark-mode colours (0 turns it off)
  dimChroma: 0.8,             // optional; toned-down dim-mode colours (1 turns it off)
})

result.customTheme        // { name, extends, css }: pass to <EluanProvider customThemes={[…]} />
result.createThemeOptions // { tokens, modes: { dim, dark } }: spread into createTheme() from @eluan/core
result.report             // markdown report: warnings, contrast corrections
result.css.theme          // standalone CSS for every mode, scoped to [data-theme="ocean"]
result.createThemeTokens  // light-mode token map only, the same object as createThemeOptions.tokens (kept for compatibility)
```

### What a theme states

A generated theme is small on purpose. It states:

- **The grey ramp**, `--color-neutral-0` to `--color-neutral-950`, once. Eluan's modes build every surface, text colour and border from that ramp, so paper, cards, hairlines, ink and the dark ground all follow it in light, dim and dark without the theme naming them.
- **The accent**: `--action-primary-*`. Step 500 of the primary ramp is the colour you picked, and the primary button uses it unchanged in every mode, with 600 for hover. Switches, checks and sliders take it from there, and the Secondary and Tertiary buttons tint from it.
- **The focus colour's input**: `--interactive-accent`, per mode. The base theme derives keyboard focus (`--interactive-border-focus`) from it. See [Focus](#focus).
- **Status and chart colours**: `--destructive-*`, `--positive-*`, `--cautionary-*`, `--informative-*`, `--important-*`, `--dataviz-*`, per mode.

Every token the base theme derives is left to it: the greys (`--container-*`, `--interactive-*`, the Ghost button's `--action-ghost-*`), the accent-tinted Secondary and Tertiary buttons (`--action-secondary-*`, `--action-tertiary-*`, the accent mixed with the greys), and the focus colour. The generator still models them: `result.semanticMap` holds every token with `inherit: true` on the ones the theme leaves alone, and the contrast pass checks them against your ramp. If a correction has to move one, the theme states it in all three modes and the report lists it. `compileResolvedTokens(result.semanticMap, primitives, mode)` returns every token's value for a mode, stated or not, for swatches and audits. Pass that mode's primitives: `result.primitives`, `result.primitivesDim` or `result.primitivesDark`.

`customTheme` and `createThemeOptions` cover light, dim and dark mode and layer on top of the built-in `eluan` theme, so its fonts and everything else stay in place. `css.theme` is the same theme as a stylesheet scoped to `[data-theme="ocean"]`, for pages that don't use `EluanProvider`. Load it after `@eluan/tokens`, and put `data-mode` on the same element as `data-theme`: its selectors need both. Apply it at the root (`<html>`): on a nested element only the greys built straight from the ramp (`--backgrounds-*`, `--foregrounds-*`, `--borders-*`) follow it, while `--container-*`, `--interactive-*` and the other grey tokens keep the root theme's values, because `@eluan/tokens` derives them on `:root` and `[data-theme="eluan"]` only. To theme one region, register `customTheme` in `customThemes` on a scoped `EluanProvider` (with `target`) instead.

### Neutral colour and tint strength

By default the greys carry a faint tint of the first accent. Two options change that:

```ts
generateTheme({
  accents: ['#FF5100'],   // blaze orange for actions
  neutral: '#909876',     // greys tinted toward a concrete green instead
  neutralTint: 0.8,       // 0 = pure grey, 1 = strongest; optional
  themeName: 'concrete',
  minContrast: 4.5,
  neutralTintRatio: 0.04,
});
```

- `neutral` takes a hex, or `'none'` for pure grey. Only its hue and strength are used; lightness comes from the ramp.
- `neutralTint` is a 0–1 range. `1` is a peak chroma of `MAX_NEUTRAL_CHROMA` (0.06), which reads as a coloured grey; the default accent tint sits near `0.15`.
- With `neutral` set and no `neutralTint`, the ramp matches the colour's own strength (up to the maximum), so a muted colour gives its own ramp back.
- With `neutralTint` alone, the tint goes toward the first accent.
- With neither, `neutralTintRatio` applies: a faint tint of the first accent.

The ramp follows the lightness and chroma shape of Eluan's own concrete grey (`NEUTRAL_CURVE`): paper at 50, the hairline at 100, ink at 800, the dark ground at 950. The tint tapers toward both ends, so page grounds and the darkest text stay close to neutral. `neutral: '#909876'` with the accent `#FF5100` gives the built-in theme back.

### The accent

The first accent is used as picked: its ramp is built around it so step 500 is exactly that colour, as long as its lightness is in the range a ramp can centre on (OKLCH 0.45–0.90, `ANCHOR_LIGHTNESS_RANGE`, which takes in yellows and limes; outside it the report warns and 500 is the nearest the curve gives, because a very dark fill would vanish on the dark ground). The primary button keeps 500 and 600 in dim and dark as well; dim's toning and dark's lift apply to the rest of the ramp.

Text on the accent is white wherever white reaches 3:1, which is the look: white on a saturated mid-tone such as `#FF5100` is about 3.3:1, under the 4.5:1 text floor. When that happens the report says so under "Primary action text". An accent too light for white (a yellow, say) gets the theme's ink instead, at the full floor. Text is checked on the fill and its hover together, so the label is the same colour in every state. To hold the primary button to 4.5:1 as well, pick a darker accent or set `--action-primary-fg` yourself.

### Focus

`--interactive-accent` is the theme's second accent: the second colour in `accents` or, when you give only one, a colour derived from it: its complement on the OKLCH wheel (moved out of the error red's way), at lightness 0.6 and a moderate chroma; a grey accent gets a quiet blue. It is the ramp `secondary`, so `result.primitives.secondary` is always there.

The base theme draws keyboard focus from it: the accent as set in light, 15% toward black in dim and 40% toward white in dark. The generator models that ring (`semanticMap['interactive-border-focus']`, `follows: 'interactive-accent'`) and picks the step of the second accent's ramp, 500 first, whose ring clears 3:1 (WCAG 1.4.11) on the card, the ground and a raised control in all three modes. The report's "Focus" section gives the step and the ratios. The ring itself is never stated: the base theme builds it.

### Button labels

The contrast pass checks every Button label on the fills it sits on, modelled the way `@eluan/tokens` derives them (a weighted OKLAB blend such as `primary.500*55+neutral.800*45` is a `color-mix()`): the default button's label on its fill, hover and pressed fill; the Secondary label (the accent mixed 45% toward the ink) on the card, the ground, its rest fill and its hover and pressed tints; the Tertiary label on its tint at rest, hover and pressed (in light and dim both are built on the raised fill; in dark they take the surface they sit on, so the tints are modelled over the lightest surface a component uses, `--container-bg-alt`, and labels that hold there hold on every darker one); the Ghost ink on the card, the ground and its hover fill; and white on the destructive red. An accent label that falls short (a light or a dark, greyish accent can) is moved toward the ink, 5 points at a time, and the theme then states it in every mode.

### Status colours

Error, warning, success and info each have a fixed OKLCH hue (27, 75, 147 and 255 degrees; `DEFAULT_SYSTEM_HUES`) that the accent doesn't set. A status hue within 24 degrees of the accent steps away from it by up to 16, and error and warning are held at least 44 degrees apart. Their chroma is 90% of the accent's but never under 0.14, so a dark, greyish accent such as `#2f3a40` still gets four distinct status colours. `systemHues` overrides a hue outright.

### Contrast correction

When a foreground falls short of the minimum against its background, the generator moves it the fewest steps along its own ramp that pass (a blend moves toward its last term, the ink, instead): darker in light mode, lighter in dark mode, and in dim whichever way suits the ground. Only when no step on the ramp passes does it fall back to the theme's ink or paper, then black or white. Text that sits on more than one surface is checked against each, and the hardest decides: body text must clear the minimum on the card, the paper ground and a raised fill; muted text on the card and the ground. Every correction is listed in `result.report`.

At the default 4.5:1 the tokens built from the greys alone need no correction for any tint, so a generated theme and the built-in one share the same grey logic. A stricter floor (`minContrast: 7`) moves muted text and the theme then states it.

### Brighter dark mode

Dark grounds swallow mid-tone colour, so dark mode resolves against `result.primitivesDark`: every colour ramp (accents and status hues, never neutral) lifted in OKLCH lightness by `darkLift`. The lift is full on steps 300–600 and tapers to nothing at 50 and 950, so surfaces and tints stay dark. The primary action's own steps, 500 and 600, are not lifted: the button is the same colour in every mode. Contrast is checked for every pair against the lifted ramp, and the report lists any corrections. Light mode is unaffected.

### Toned-down dim mode

Dim is light mode with the volume down. Status and chart tokens resolve one step deeper on their ramp than in light (status tint 100 → 200, status text 700 → 800; 950 stays put), against `result.primitivesDim`, where every colour ramp keeps `dimChroma` of the OKLCH chroma it has in light mode, 0.8 by default, so nothing shouts on the softer ground. Each dim step takes the chroma of its light counterpart, the step above, so tints get quieter rather than louder.

The greys are not changed for dim: the same ramp, read deeper by the base theme (the card between 50 and 100, the ground between 100 and 200, ink at 900). The primary action stays as picked.

Each entry's dim ref is pinned in the semantic map (`semanticMap[token].dim`) and gets its own contrast pass, so the report can list dim corrections too. Light and dark output don't change with `dimChroma`.

Lower-level helpers are exported too — `generateScale`, `buildPrimitives`, `buildDarkPrimitives`, `buildDimPrimitives`, `buildSemanticMap`, `dimRef`, `checkContrast`, `autoCorrect`, `compileThemeCSS`, `compileCreateThemeTokens`, `compileResolvedTokens`, `compileNeutralRamp`, `compileCustomThemeCSS`, `resolveRef`, `anchorCurve`, and the `hexToOklch` / `oklchToHex` color utilities. See the exported TypeScript types for the full shape of `GeneratorResult`.

## Use in the browser

The package entry pulls in nothing from Node — no `fs`, no `crypto` — so you can import it in a client component and generate a theme live from user input. A `check:browser` script bundles the built entry with `esbuild --platform=browser` in CI to keep it that way.

```tsx
"use client"

import { generateTheme } from "@eluan/theme-generator"

function applyTheme(accent: string) {
  const { customTheme, createThemeOptions } = generateTheme({
    accents: [accent],
    themeName: "live",
    minContrast: 4.5,
    neutralTintRatio: 0.04,
  })

  // Option A — with EluanProvider: register it and switch to it
  //   <EluanProvider customThemes={[customTheme]} /> … setTheme("live")

  // Option B — without the Provider: inject the CSS and set the attributes it targets
  const style = document.createElement("style")
  style.textContent = customTheme.css
  document.head.append(style)
  document.documentElement.dataset.theme = "eluan"
  document.documentElement.dataset.themeCustom = "live"

  // Option C — the token maps, for createTheme({ name: "live", ...createThemeOptions })
  return createThemeOptions
}
```

`generateTheme` is synchronous and typically runs in a few milliseconds, but it is pure CPU work — debounce it if you are calling it on every keystroke of a color input.

Each generated theme carries a short input fingerprint (`computeInputHash`) in its CSS header. It is a cache-busting marker derived from the accents and contrast settings, not a cryptographic digest.

## License

MIT
