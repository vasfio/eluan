---
name: theming
---

# Theming

## Overview

Eluan's look comes from CSS custom properties in three layers: primitives (raw values), modes (light, dim, dark aliases) and themes (the semantic tokens components read). `EluanProvider` activates them with attributes on `<html>`:

| Attribute | Values | Set with | Controls |
| --- | --- | --- | --- |
| `data-theme` | `eluan` or a custom theme name | `defaultTheme`, `setTheme` | the grey ramp, the accent, the status colours and the font families |
| `data-mode` | `light`, `dim`, `dark` | `defaultMode`, `setMode` | which mode aliases the theme resolves against |
| `data-spacing` | `compact`, `standard`, `wide` | `defaultSpacing`, `setSpacing` | every `--spacing-*` and `--size-*`: the room around text, never the text |
| `data-curves` | `sharp`, `slight`, `sweeping` (default) | `defaultCurves`, `setCurves` | The curves scale: `--curves-xxs` … `--curves-xl` and `--curves-container`. `--curves-control` stays a capsule |
| `data-typeset` | `app`, `small`, `medium`, `large`, or absent | `defaultTypeset`, `setTypeset` | absent keeps type fluid; `app` pins the whole-pixel scale for app screens; the others pin one column of the fluid scale |
| `data-motion` | `reduced`, `none`, or absent (`"system"`, the default) | `defaultMotion`, `setMotion` | absent lets the OS `prefers-reduced-motion` setting decide; `reduced` removes movement and keeps fades; `none` takes every duration to near zero. See [motion.md](./motion.md) |

`eluan` is the only built-in theme: concrete greys (a warm, faintly green grey) with blaze orange as the accent. A brand theme is a custom theme made with `createTheme()`, usually from `@eluan/theme-generator` output. It changes colour only. The look (what is flat, raised, lit and recessed; see [look.md](./look.md)) is the same in every theme.

A theme is two decisions: the grey and the accent.

- **The grey ramp**, `--color-neutral-0` to `--color-neutral-950`. Every mode builds its surfaces, text and borders from it: paper at 50, the hairline at 100, ink at 800, the dark ground at 950. The generator tints it toward a colour you name (`neutral`, a hex or `"none"`; the first accent if you name none) and by how much (`neutralTint`, 0 to 1).
- **The accent.** The primary action is the colour exactly as picked, in light, dim and dark, with white text on it. The secondary and tertiary buttons, switches, checks and progress take it from there. Keyboard focus takes the theme's second accent (`--interactive-accent`, teal in `eluan`). A generated theme sets its own: the second accent you give, or one derived from the first, at a step whose focus ring clears 3:1 in every mode. A hand-made `createTheme()` theme inherits the teal unless it sets its own, or `initial` to fall back to the accent.

The generator also derives status and chart colours (each status on its own fixed hue, stepping aside from the accent, so they stay distinct for any accent) and takes a minimum contrast ratio (default 4.5). Corner style, density and type scale are Provider axes, not generator output.

Contrast is checked when the theme is generated. The generator auto-corrects any foreground and background pair that falls below the minimum, moving the foreground the fewest steps along its own ramp that pass, and lists the corrections in its report. That's why you never override colour pairs by hand. One pair is held to 3:1 instead: white on the accent, which is part of the look (about 3.3:1 on the built-in orange). An accent too light for white gets dark text automatically; the report says when the primary button's text is under the configured minimum.

## Rules

1. Change the look through the theme or a Provider axis. Never restyle a single component.
2. Get brand colours from the theme generator. Never hand-pick hex values for semantic tokens.
3. Never override one token of a foreground and background pair. Regenerate the theme instead, so contrast stays checked.
4. Use `defaultCurves` for corner style and `defaultSpacing` for density. Don't override `--curves-container`, `--curves-*` or `--spacing-*` values.
5. Let `EluanProvider` own the `data-*` attributes. Never set them in your own effects.
6. Use `useEluanTheme()` to read or change theme, mode, spacing, curves, typeset and motion at runtime.
7. Never add a second built-in theme to the library. Custom themes live in the app.
8. Give custom themes a unique name that starts with a letter. `eluan` is taken.
9. A theme sets colour and fonts. Never use one to change the look: don't override the tokens styles.css derives (`--backgrounds-page`, `--interactive-bg-raised`, `--interactive-bg-well`, `--interactive-bg-field`, the `--action-secondary-*` and `--action-tertiary-*` tints), `--curves-*` or `--elevation-*` in a theme.

## Tokens

These are the tokens a custom theme sets: the grey ramp and the fonts, plus the accent (`--action-primary-*`) and the status colours listed in [colour.md](./colour.md).

<!-- tokens:start -->
| Token | Value (default theme) | Use for |
| --- | --- | --- |
| `--color-neutral-0` | `--color-concrete-0` → oklch(1.0000 0.0000 0.00) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-50` | `--color-concrete-50` → oklch(0.9868 0.0028 128.49) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-100` | `--color-concrete-100` → oklch(0.9522 0.0070 124.45) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-200` | `--color-concrete-200` → oklch(0.8827 0.0165 118.16) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-300` | `--color-concrete-300` → oklch(0.8111 0.0267 118.99) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-400` | `--color-concrete-400` → oklch(0.7378 0.0385 119.16) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-500` | `--color-concrete-500` → oklch(0.6639 0.0492 118.51) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-600` | `--color-concrete-600` → oklch(0.5744 0.0466 119.64) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-700` | `--color-concrete-700` → oklch(0.4767 0.0377 119.25) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-800` | `--color-concrete-800` → oklch(0.3738 0.0284 118.54) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-900` | `--color-concrete-900` → oklch(0.2982 0.0213 119.11) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--color-neutral-950` | `--color-concrete-950` → oklch(0.2257 0.0152 119.03) | Theme's neutral ramp; modes derive backgrounds and foregrounds from it |
| `--font-heading` | "Inter Variable" | Headings |
| `--font-body` | "Inter Variable" | Body text and UI |
| `--font-mono` | "Paper Mono" | Code and tabular figures |
<!-- tokens:end -->

## Generating a theme

From the CLI (writes `custom-theme.css` and `create-theme.json` for applying the theme, plus `primitives.json`, `semantic.json`, `theme.css`, `preview.html` and `report.md`, to the output directory):

```bash
pnpm dlx @eluan/theme-generator generate --accent "#2F6F5E" --neutral "#7A8C82" --name forest --out ./src/theme
```

From code (pure colour maths, runs in Node and the browser):

```ts
import { generateTheme } from "@eluan/theme-generator";

const result = generateTheme({
  accents: ["#2F6F5E"],
  themeName: "forest",
  minContrast: 4.5,
  neutralTintRatio: 0.04,
});

result.customTheme; // ready for EluanProvider's customThemes: light, dim and dark, layered on eluan
result.createThemeOptions; // { tokens, modes: { dim, dark } } for createTheme()
result.report; // markdown: warnings and contrast corrections
```

`minContrast` (the contrast floor, 1 to 21) and `neutralTintRatio` are optional and default to 4.5 and 0.04; the examples here pass them to show the values.

The output is small on purpose: the grey ramp, the primary action and the status and chart colours. Surface, text and border tokens are not in it, because the base theme builds them from the ramp in every mode. Don't add them back by hand.

To tint the greys toward a colour other than the accent, pass `neutral` (and `neutralTint` for strength):

```ts
generateTheme({ accents: ["#FF5100"], neutral: "#909876", themeName: "brand", minContrast: 4.5, neutralTintRatio: 0.04 });
```

Status and chart colours come out brighter in dark mode (`darkLift`, 0.08 by default) and quieter in dim (`dimChroma`, 0.8), with contrast still checked for every pair. The primary action is not adjusted: it is the picked colour in every mode. Don't brighten or tone colours by hand.

The accent hex is the one place a raw colour belongs: it's generator input, not a token value. Keep the generator call or its output in the app's source, next to the code that registers the theme. If you ship `customTheme.css` as a static stylesheet, `npx @eluan/core check` leaves the custom properties inside its `[data-theme-custom="…"]` blocks alone, since that block is the theme; raw colours anywhere else are still reported. <!-- REVIEW: the repo has no convention for where a generated theme lives in a consumer app; ./src/theme is a suggestion. -->

## Applying and switching a theme

```tsx
import "@eluan/core/styles.css";
import { EluanProvider, useEluanTheme } from "@eluan/core";
import { generateTheme } from "@eluan/theme-generator";

const { customTheme: forest } = generateTheme({ accents: ["#2F6F5E"], themeName: "forest", minContrast: 4.5, neutralTintRatio: 0.04 });

export function App({ children }: { children: React.ReactNode }) {
  return (
    <EluanProvider customThemes={[forest]} defaultTheme="forest">
      {children}
    </EluanProvider>
  );
}

export function ThemeSwitch() {
  const { theme, setTheme } = useEluanTheme();
  return (
    <button type="button" onClick={() => setTheme(theme === "forest" ? "eluan" : "forest")}>
      Switch theme
    </button>
  );
}
```

The Provider sets `data-theme="eluan"` plus `data-theme-custom="forest"`, injects the theme's CSS once, and applies its dim and dark values with `data-mode`.

To mix generated colours with tokens of your own (fonts, say), use `createTheme`, which extends `eluan` and takes per-mode overrides under `modes`:

```tsx
import { createTheme } from "@eluan/core";
import { generateTheme } from "@eluan/theme-generator";

const { createThemeOptions } = generateTheme({ accents: ["#2F6F5E"], themeName: "forest", minContrast: 4.5, neutralTintRatio: 0.04 });

export const forest = createTheme({
  name: "forest",
  ...createThemeOptions,
  tokens: { ...createThemeOptions.tokens, "--font-heading": '"Fraunces", serif' },
});
```

Don't apply `createThemeTokens` alone: it has no dim or dark values. `result.css.theme` is for pages without `EluanProvider`; it needs `data-theme` and `data-mode` on the same element, and that element must be the root (`<html>`). On a nested element only the ramp-built greys (`--backgrounds-*`, `--foregrounds-*`, `--borders-*`) follow the theme; `--container-*`, `--interactive-*` and the other grey tokens keep the root theme's values. To theme one region, register `customTheme` in `customThemes` on a scoped `EluanProvider` (with `target`) instead.

Dark mode, density, corner style and motion are separate axes:

```tsx
const { setMode, setSpacing, setCurves, setMotion } = useEluanTheme();
setMode("dark"); // light | dim | dark
setSpacing("compact"); // compact | standard | wide
setCurves("sharp"); // sharp | slight | sweeping
setMotion("reduced"); // system | reduced | none
```

The Provider persists these choices to `localStorage` and follows the OS colour scheme until the user picks a mode.

## Scoped themes

To theme one region, point an `EluanProvider` at that element with `target`, and pass the same element to `portalContainer` so its overlays (Dialog, Popover, Select, menus, Tooltip) render inside the scope. Without `portalContainer`, overlays mount in `document.body` and show the default theme.

## Choosing a value

| If you need… | Use |
| --- | --- |
| a brand colour | the theme generator's `customTheme`, registered with `customThemes` |
| sharper containers everywhere | `defaultCurves="slight"` or `"sharp"` |
| greys that lean toward a brand colour | the generator's `neutral` and `neutralTint` |
| a denser or roomier UI | `defaultSpacing="compact"` or `"wide"` |
| a dark mode toggle | a Switch that calls `setMode` from `useEluanTheme()` |
| a different font | override `--font-heading` and `--font-body` in `createTheme` |
| one region in another theme | a scoped `EluanProvider` with `target` and `portalContainer` |
| one-off change to a single region | wrap it in an element with an inline token override, as a last resort |

## Dos and don'ts

**Do:** change the look at the theme level.

```tsx
const { customTheme: brand } = generateTheme({ accents: ["#2F6F5E"], themeName: "brand", minContrast: 4.5, neutralTintRatio: 0.04 });

<EluanProvider customThemes={[brand]} defaultTheme="brand">
  <App />
</EluanProvider>;
```

**Don't:** restyle components one by one or hardcode a brand colour.

```tsx
<div style={{ "--action-primary-bg": "#2F6F5E", borderRadius: 16 } as React.CSSProperties}>
  <Button>Save</Button>
</div>
```

**Do:** toggle dark mode through the Provider.

```tsx
const { mode, setMode } = useEluanTheme();
<Switch checked={mode === "dark"} onCheckedChange={(on) => setMode(on ? "dark" : "light")} aria-label="Dark mode" />;
```

**Don't:** set the attribute yourself.

```tsx
useEffect(() => document.documentElement.setAttribute("data-mode", "dark"), []);
```

## Common agent mistakes

_Filled from evals._
