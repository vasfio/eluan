# @eluan/tokens

> Design tokens, CSS variables, themes, and fonts for the [Eluan](https://github.com/vasfio/eluan) design system.

A three-layer token architecture (primitives → modes → themes) exposed as CSS custom properties scoped to `[data-theme]`, `[data-mode]`, `[data-spacing]`, `[data-curves]`, and `[data-typeset]` attributes.

## Install

```bash
npm install @eluan/tokens
yarn add @eluan/tokens
pnpm add @eluan/tokens
bun add @eluan/tokens
```

## Use

Import the full token CSS once at the root of your app:

```ts
import "@eluan/tokens/css"
```

Then activate a theme by setting attributes on `<html>` (or use `<EluanProvider>` from `@eluan/core`, which wires this up automatically):

```html
<html data-theme="eluan" data-mode="light" data-spacing="standard" data-curves="sweeping">
```

## Token families

| Family | Tokens | Driven by |
|---|---|---|
| Color | `--container-*`, `--interactive-*`, `--action-*-*`, `--positive-*`, `--cautionary-*`, `--destructive-*`, `--informative-*`, `--important-*`, `--dataviz-N-*` | `data-theme` + `data-mode` |
| Grey ramp | `--color-neutral-0` … `--color-neutral-950` | `data-theme` |
| Mode aliases | `--backgrounds-*`, `--foregrounds-*`, `--borders-primary` (hairline), `--borders-secondary` (field and control border) | `data-mode`, built from the grey ramp |
| The look | `--shell-ground`, `--surface-*`, `--control-*`, `--item-selected-*`, `--focus-ring` | fixed; follows `data-theme` + `data-mode` |
| Spacing | `--spacing-xxs` … `--spacing-4xl` | `data-spacing` |
| Sizing | `--size-xxs` … `--size-4xl` | `data-spacing` |
| Curves | `--surface-radius`, `--curves-xxs` … `--curves-xl` | `data-curves` (`--surface-radius` also steps with `data-spacing`) |
| Control shape | `--control-radius` | nothing: always a capsule |
| Typeset | `--font-size-step-6` … `--font-size-step-neg3`, plus `--line-height-step-*` and `--letter-spacing-step-*` | viewport, or `data-typeset` |
| Font-size aliases | `--font-size-xs` … `--font-size-5xl` | each points at one typeset step, the same in every density |
| Fonts | `--font-heading`, `--font-body`, `--font-mono` | `data-theme` |

The typeset is a fluid 10-step scale: each step interpolates between anchors at 480px, 748px, and 1024px viewport widths, so type resizes without media queries. `data-typeset="small" \| "medium" \| "large"` pins the whole scale (or any subtree) to one column, and `data-typeset="app"` pins a whole-pixel scale for app screens (11, 12, 13, 14, 16, 20, 24…); omit the attribute for fluid behaviour. Full details in the [theming guide](https://github.com/vasfio/eluan/blob/main/docs/theming.md#the-typeset-axis).

## Axes

- **Mode** (`data-mode="light" | "dim" | "dark"`). All three are built from the theme's one grey ramp, `--color-neutral-0` to `--color-neutral-950` (in the built-in theme these alias `--color-concrete-*`). Light: cards white, ground paper (step 50), text ink (step 800). Dark: ground step 950, cards 900, raised controls 800. Dim is a soft light mode read deeper on the same ramp; it has no ramp of its own.
- **Density** (`data-spacing="compact" | "standard" | "wide"`). Changes spacing (`--spacing-*`) and sizes (`--size-*`; a control is 28 / 36 / 44px tall) only. It does not change text size: font size, line height and tracking belong to the typeset.
- **Curves** (`data-curves="sharp" | "slight" | "sweeping"`, default `sweeping`). Governs surfaces only: `--surface-radius` (cards, tables, dialogs, panels) is 6px, 12px or 20px at standard density, stepping down in compact and up in wide, and the small `--curves-*` scale is for inner parts. Controls are always capsules via `--control-radius`.

## The look

There is one look and no style to choose. It comes from tokens that follow the theme and the mode:

- The page is a paper ground (`--shell-ground`).
- Cards and tables are flat: a surface fill plus a hairline, no shadow (`--surface-bg`, `--surface-border`).
- Controls (buttons, select triggers, the selected segment) are raised capsules (`--control-bg`, `--control-shadow`).
- The primary button is the one lit thing: the accent, with a glow.
- Inputs and the tracks of switches, sliders and segmented controls are recessed (`--control-field-*`, `--control-well-*`).
- Menus, popovers, toasts and dialogs float on elevation levels.

The primary action is the accent as picked, the same colour in light, dim and dark, with white text (about 3.3:1 on the built-in orange, an intentional exception to the 4.5:1 text floor). Switches, checks, radios, sliders, progress, the chosen calendar day and the focus ring (`--focus-ring`) take the accent. A selected row, tree node, page or pressed toggle is quiet: `--item-selected-bg` and `--item-selected-fg`.

## Fonts

Two faces ship with the package:

- **Paper Mono** — the monospace face for every theme. A variable font (weight axis 100–800) vendored as WOFF2 inside the package, so it works offline with no CDN or extra dependency. Licensed under the SIL Open Font License 1.1.
- **Inter Variable** — the `eluan` theme's heading and body face, self-hosted via `@fontsource-variable/inter` (weight axis 100–900, so every weight is a real face).

## Subpath exports

```ts
import "@eluan/tokens/css"                        // all tokens
import "@eluan/tokens/fonts/all"                  // every built-in theme's fonts
import "@eluan/tokens/fonts/base"                 // shared mono face only
import "@eluan/tokens/fonts/eluan"              // a single theme's fonts
import { themes, modes, type Theme } from "@eluan/tokens"
```

## JS exports

Alongside the CSS, the package exports the raw values for non-CSS consumers (React Native, canvas rendering, design-tool sync):

```ts
import {
  primitiveColors, radius, sizing, sizingSteps, spacing, viewports,
  typeset, typesetAnchors, typesetSteps, lineHeightSteps, letterSpacingSteps,
  resolveTypesetSize,
  fontWeights, fontFamilies, shadows, durations, easings, zIndices, breakpoints,
  themes, modes, spacingScales, curveScales, themeFonts, loadThemeFonts,
} from "@eluan/tokens"

resolveTypesetSize("0", 900) // the fluid step-0 size at a 900px viewport
```

`fontSizes` is deprecated — it predates the fluid typeset. Use `typeset` with `resolveTypesetSize()`.

## Built-in themes

`eluan` is the only built-in theme: concrete greys (a warm, faintly green grey ramp, `--color-concrete-*`) with blaze orange `#FF5100` as the accent. Every custom theme starts from it and changes colour only, never the look. Define your own via `createTheme()` from `@eluan/core`, or generate a theme from your brand colors with [`@eluan/theme-generator`](https://github.com/vasfio/eluan/tree/main/packages/theme-generator). See the [theming guide](https://github.com/vasfio/eluan/blob/main/docs/theming.md).

## License

MIT
