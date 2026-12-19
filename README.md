# Eluan Design System

[![CI](https://github.com/vasfio/eluan/actions/workflows/ci.yml/badge.svg)](https://github.com/vasfio/eluan/actions/workflows/ci.yml)
[![@eluan/core](https://img.shields.io/npm/v/@eluan/core?label=%40eluan%2Fcore)](https://www.npmjs.com/package/@eluan/core)
[![@eluan/tokens](https://img.shields.io/npm/v/@eluan/tokens?label=%40eluan%2Ftokens)](https://www.npmjs.com/package/@eluan/tokens)
[![@eluan/theme-generator](https://img.shields.io/npm/v/@eluan/theme-generator?label=%40eluan%2Ftheme-generator)](https://www.npmjs.com/package/@eluan/theme-generator)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

A multi-package design system monorepo built with React, StyleX, and Radix UI primitives. Eluan provides a complete three-layer token architecture, core UI components, layout patterns, and React Native components.

**[Live Storybook →](https://eluan.vercel.app)**

**Documentation:** [Theming guide](./docs/theming.md) · [Layout guide](./docs/layout.md) · [Contributing](./CONTRIBUTING.md)

## Packages

| Package | Description | Version |
|---------|-------------|---------|
| [`@eluan/tokens`](#eluantokens) | Design tokens (colors, spacing, themes, fonts) | [![npm](https://img.shields.io/npm/v/@eluan/tokens?label=)](https://www.npmjs.com/package/@eluan/tokens) |
| [`@eluan/core`](#eluancore) | UI components and layout patterns | [![npm](https://img.shields.io/npm/v/@eluan/core?label=)](https://www.npmjs.com/package/@eluan/core) |
| [`@eluan/theme-generator`](#eluantheme-generator) | CLI + browser-safe library that generates accessible theme token sets from accent colors | [![npm](https://img.shields.io/npm/v/@eluan/theme-generator?label=)](https://www.npmjs.com/package/@eluan/theme-generator) |
| [`@eluan/native`](#eluannative) | React Native components | _not yet published_ |

## Quick Start

```bash
npm install @eluan/core @eluan/tokens
yarn add @eluan/core @eluan/tokens
pnpm add @eluan/core @eluan/tokens
bun add @eluan/core @eluan/tokens
```

```tsx
// One import — core's styles.css bundles every token layer (primitives, modes,
// themes, spacing, curves). A separate @eluan/tokens/css import is not needed.
import "@eluan/core/styles.css"
import "@eluan/tokens/fonts/eluan" // theme fonts (optional)

import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  EluanProvider,
} from "@eluan/core"

function App() {
  return (
    <EluanProvider defaultTheme="eluan" defaultMode="light">
      <Card>
        <CardHeader>
          <CardTitle>Hello Eluan</CardTitle>
        </CardHeader>
        <CardContent>
          <Button>Click me</Button>
        </CardContent>
      </Card>
    </EluanProvider>
  )
}
```

---

## Using Eluan with agents

`@eluan/core` ships an agent skill: guidance that tells coding agents which component to use for a task, how to lay out an app screen or a content page, the rules each component follows, and which tokens to use. Install it into your project:

```bash
npx @eluan/core skill install        # add --app for an app of dashboards, tables and settings
```

That copies the skill to `.claude/skills/eluan` and adds a short block to `CLAUDE.md` (and to `AGENTS.md` if you keep one) telling agents to read it before they touch interface code. Commit both: a skill that only sits in `node_modules` is never read. Run the command again after upgrading `@eluan/core`; `npx @eluan/core skill status` says whether the installed copy is current.

Check interface code against the rules a pattern match can prove (raw values, `className` on Eluan components, arithmetic on tokens, hand-sized icons, and with `--app` the app-screen type ramp):

```bash
npx @eluan/core check src
```

The skill's source is [`skills/eluan`](skills/eluan). `pnpm skills:build` regenerates its token tables, component index, API tables and `DESIGN.md`; `pnpm skills:check` validates it and type-checks its examples (build the packages first).

---

## Monorepo Setup

**Package manager:** pnpm (v10.32+) with workspaces

```bash
# Install all dependencies
pnpm install

# Build all packages (tokens -> core)
pnpm build

# Run core Storybook (port 6006)
pnpm storybook

# Run all tests
pnpm test

# Lint all packages
pnpm lint
```

### Dependency Graph

```
@eluan/tokens          (foundational - no internal deps)
    |
    +---> @eluan/core   (depends on tokens)
    |
    +---> @eluan/native (depends on tokens)
```

Build order matters: always build `tokens` first, then `core`.

### Project Structure

```
eluan/
  packages/
    tokens/      @eluan/tokens   Design tokens, CSS variables, fonts
    core/        @eluan/core     UI and marketing components
    native/      @eluan/native   22 React Native component categories
  package.json   Root workspace config, scripts
```

---

## `@eluan/tokens`

The token foundation of the design system. Provides CSS variables, self-hosted fonts, and a fully typed TypeScript API for the raw token values.

### Installation

```bash
npm install @eluan/tokens
yarn add @eluan/tokens
pnpm add @eluan/tokens
bun add @eluan/tokens
```

### Three-Layer Token Architecture

```
Layer 1: Primitives   Raw values (21 color palettes, spacing, radius, sizing, viewports)
Layer 2: Modes        Semantic aliases that adapt to Light / Dim / Dark
Layer 3: Themes       Component-level tokens for built-in and custom visual identities
```

Every token belongs to one schema family: the primitives (`--color-*` and the named palettes, `--radius-*`, `--sizing-*`, `--mono-*`, `--viewports-*`), `--backgrounds-*`, `--foregrounds-*`, `--borders-*`, `--container-*`, `--interactive-*`, `--action-*`, the status families (`--positive-*`, `--cautionary-*`, `--destructive-*`, `--informative-*`, `--important-*`), `--dataviz-*`, `--curves-*`, `--spacing-*`, `--size-*`, typography (`--font-*`, `--line-*`, `--letter-*`), motion (`--duration-*`, `--ease-*`, `--motion-*`) and `--elevation-*`. Tokens built from other tokens (the raised and recessed control fills, the accent tints of the secondary and tertiary buttons, the focus colour) are declared in `styles.css`, in those same families. `pnpm lint` runs `scripts/lint-tokens.mjs`, which fails on any other family: adding one is a schema decision.

Activated via HTML data attributes:

```html
<html
  data-mode="light"           <!-- light | dim | dark -->
  data-theme="eluan"        <!-- eluan | custom theme name -->
  data-spacing="standard"     <!-- compact | standard | wide -->
  data-curves="sweeping"      <!-- sharp | slight | sweeping -->
  data-typeset="large"        <!-- app | small | medium | large; omit for fluid type -->
  data-motion="reduced"       <!-- reduced | none; omit to follow the OS setting -->
>
```

### Exports

#### CSS Tokens (`@eluan/tokens/css`)

The main CSS entry point. Imports all token layers (primitives, modes, themes, spacing, typeset, curves, and the derived tokens in styles.css) and sets base styles. Only loads the shared Paper Mono font; theme-specific fonts are loaded separately.

```css
/* In your app's CSS or globals.css */
@import "@eluan/tokens/css";
```

This provides all CSS variables across all three layers:

```css
/* Layer 1: Primitives (always on :root) */
var(--color-blazeorange-500)       /* 21 palettes x 11 shades (50-950) */
var(--color-mono-0)                /* Mono has 12 shades (0-950) */
var(--spacing-space-16)            /* 24 spacing values (0-320) */
var(--radius-radius-8)             /* 13 radius values (none-full) */
var(--sizing-size-m)               /* 9 t-shirt sizing values (none-xxxl) + 14 numeric steps (12-240) */
var(--viewports-screen-l)          /* 9 viewport breakpoints (xxs-4xl) */

/* Layer 2: Modes (adapt to data-mode; theme tokens build on these; components read only --backgrounds-page and --backgrounds-overlay) */
var(--backgrounds-primary)         /* 5 background levels: primary-quinary */
var(--foregrounds-primary)         /* 5 foreground levels: primary-quinary */
var(--borders-primary)             /* 2 border levels: primary (hairline), secondary (field and control border) */
var(--crimson-main)                /* Per palette: main, background, tint, foreground, shade */

/* Layer 3: Themes (adapt to data-theme) */
var(--color-neutral-500)           /* The theme's grey ramp, 0-950; every mode builds its surfaces, text and borders from it */
var(--container-bg)                /* Container: bg, bg-alt, bg-inverse, border, border-alt, border-inverse, fg, fg-alt, fg-inverse */
var(--interactive-fg)              /* Interactive: 18 state variants */
var(--action-primary-bg)           /* Action Primary: 11 variants; the secondary and tertiary buttons tint from it */
var(--interactive-accent)          /* The theme's second accent (teal in eluan); keyboard focus derives from it */
var(--action-secondary-fg)         /* Action Secondary: the accent-tinted Secondary button */
var(--action-tertiary-bg)          /* Action Tertiary: the accent-tint Tertiary button (its label: --action-tertiary-fg) */
var(--action-ghost-fg)             /* Action Ghost: the Ghost button's ink and hover fill */
var(--action-neutral-bg)           /* Action Neutral: the Toast's cancel button */
var(--destructive-fg)              /* Destructive: 15 variants, plus --destructive-solid-* for the solid button */
var(--cautionary-fg)               /* Cautionary: 9 variants */
var(--informative-fg)              /* Informative: 9 variants */
var(--positive-fg)                 /* Positive: 9 variants */
var(--important-fg)                /* Important: 9 variants */
var(--dataviz-1-main)              /* Data Viz: 8 color series x 3 variants each */

/* Semantic spacing (adapt to data-spacing) */
var(--spacing-xxs)                 /* 9 levels: xxs, xs, sm, md, lg, xl, 2xl, 3xl, 4xl */

/* Curves (adapt to data-curves) */
var(--curves-sm)                   /* Small inner parts. 6 levels: xxs, xs, sm, md, lg, xl */
var(--curves-container)            /* Cards, tables, dialogs, panels: also steps with density */
var(--curves-control)              /* Buttons, inputs, selects: always a capsule, whatever data-curves says */

/* Derived in styles.css from the theme and mode (schema families, not an axis) */
var(--backgrounds-page)            /* The page: paper; --backgrounds-overlay is the scrim */
var(--container-bg)                /* Flat surfaces (cards, tables), with --container-border */
var(--interactive-bg-raised)       /* Raised controls, with --elevation-control and --elevation-control-sheen */
var(--interactive-bg-field)        /* Recessed fields; --interactive-bg-well for tracks */
var(--interactive-bg-selected)     /* A chosen row or item, with --interactive-fg-selected */
var(--interactive-border-focus)    /* Keyboard focus: the second accent, per mode; --elevation-focus is a field's halo */

/* Fluid typeset (follows the viewport, or pins to data-typeset) */
var(--font-size-step-0)            /* 10 steps: step-6 ... step-0 ... step-neg3 */
var(--line-height-step-0)          /* one per step */
var(--letter-spacing-step-0)       /* one per step, in em */

/* Font-size aliases (each points at one typeset step, the same in every density) */
var(--font-size-base)              /* 9 levels: xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl */

/* Fonts (set per theme) */
var(--font-heading)
var(--font-body)
var(--font-mono)
```

#### Per-Theme Font CSS

Fonts are split per theme so you only ship the fonts your app actually uses. Only Paper Mono (the universal monospace font) is included in the base CSS.

```css
/* Static import: pick the one matching your theme */
@import "@eluan/tokens/fonts/eluan";         /* Inter (heading + body) */

/* Special imports */
@import "@eluan/tokens/fonts/base";            /* Paper Mono only (already in /css) */
@import "@eluan/tokens/fonts/all";             /* All fonts (for Storybook / development) */
```

**Theme Font Mapping:**

| Theme | Heading Font | Body Font | Mono Font |
|-------|-------------|-----------|-----------|
| `eluan` | Inter | Inter | Paper Mono |

Custom themes inherit these unless they override `--font-heading` / `--font-body` / `--font-mono`; load those faces yourself.

All fonts are self-hosted -- no CDN dependency. Inter comes from `@fontsource-variable` as a variable font with a 100-900 weight axis; Paper Mono (SIL Open Font License 1.1) is vendored inside `@eluan/tokens` as a variable WOFF2 with a 100-800 weight axis.

#### Dynamic Font Loading (JavaScript)

For apps that support runtime theme switching:

```tsx
import { loadThemeFonts, type Theme } from "@eluan/tokens"

// In a React component or theme provider:
useEffect(() => {
  loadThemeFonts(theme as Theme)
}, [theme])
```

`loadThemeFonts()` uses dynamic `import()` so your bundler (Vite, webpack) code-splits each theme's fonts into a separate chunk. Fonts are cached after first load -- switching back to a previously loaded theme is instant.

#### TypeScript API (`@eluan/tokens`)

The default export provides all tokens as typed JavaScript constants, useful for React Native, server-side logic, or any non-CSS context.

```ts
import {
  // -- Enums & Types --
  modes,                // ["light", "dim", "dark"] as const
  themes,               // ["eluan"] as const
  spacingScales,        // ["compact", "standard", "wide"] as const
  curveScales,          // ["sharp", "slight", "sweeping"] as const
  colorPalettes,        // ["blazeorange", "bluechill", ...21 total] as const
  colorShades,          // ["50", "100", "200", ... "950"] as const
  monoShades,           // ["0", "50", "100", ... "950"] as const
  type Mode,
  type Theme,
  type SpacingScale,
  type CurveScale,
  type ColorPalette,
  type ColorShade,
  type MonoShade,

  // -- Raw Values (cross-platform) --
  primitiveColors,      // Record<palette, Record<shade, hex>>  -- all 21 palettes, 11+ shades each
  radius,               // { none: "0rem", 1: "0.0625rem", 2: "0.125rem", ..., full: "62.4375rem" }
  sizing,               // { none: "0rem", xxs: "0.5rem", xs: "1rem", ..., xxxl: "10rem" }
  sizingSteps,          // { 12: "0.75rem", 16: "1rem", 20: "1.25rem", ..., 240: "15rem" }  -- what --size-* resolves to
  spacing,              // { 0: "0rem", 2: "0.125rem", 4: "0.25rem", ..., 320: "20rem" }
  viewports,            // { xxs: "20rem", xs: "25.875rem", ..., "4xl": "161.25rem" }
  breakpoints,          // { xxs: 320, xs: 414, s: 480, ..., "4xl": 2580 }  (px numbers)

  // -- Typeset (the fluid type scale) --
  typeset,              // { "6": { small, medium, large }, ..., neg3: {...} }  px per anchor
  typesetAnchors,       // { small: 480, medium: 748, large: 1024 }  viewport px
  typesetSteps,         // ["6", "5", ... "0", "neg1", "neg2", "neg3"] as const
  lineHeightSteps,      // Record<TypesetStep, number>
  letterSpacingSteps,   // Record<TypesetStep, number>  -- em multipliers
  resolveTypesetSize,   // (step, viewportWidthPx) => px, matching the CSS clamp()
  type TypesetStep,
  type TypesetViewport,

  // -- Typography --
  fontSizes,            // @deprecated -- superseded by `typeset`
  fontWeights,          // { thin: "100", extralight: "200", ..., black: "900" }
  lineHeights,          // { none: 1, tight: 1.25, snug: 1.375, normal: 1.5, relaxed: 1.625, loose: 2 }
  letterSpacing,        // { tighter: -0.8, tight: -0.4, normal: 0, wide: 0.4, wider: 0.8, widest: 1.6 }
  fontFamilies,         // { heading: "var(--font-heading)", body: "var(--font-body)", mono: "var(--font-mono)" }
  themeFonts,           // Record<Theme, { heading: string; body: string }>

  // -- Visual --
  shadows,              // { sm, default, md, lg, xl, "2xl", inner, none }
  zIndices,             // { hide: -1, base: 0, docked: 10, dropdown: 1000, ..., tooltip: 1800 }

  // -- Motion (mirrors motion.css: --duration-*, --ease-*, --motion-*) --
  durations,            // { xs: 100, sm: 150, md: 200, lg: 280, xl: 420 } (ms)
  easings,              // { out, inOut, sheet, state, bubble, bubbleSpring, linear }
  motion,               // { pressScale: 0.97, popScale: 0.96, shift: 4, stagger: 40, ... }

  // -- Dynamic Font Loader --
  loadThemeFonts,       // (theme: Theme) => Promise<void>

  // -- All Types --
  type PrimitiveColor,
  type RadiusToken,
  type SizingToken,
  type SpacingToken,
  type ViewportToken,
  type FontSizeToken,
  type FontWeightToken,
  type ShadowToken,
  type BreakpointToken,
} from "@eluan/tokens"
```

## `@eluan/core`

60+ UI components built on Radix UI primitives, styled with StyleX and Eluan tokens.

### Installation

```bash
npm install @eluan/core @eluan/tokens
yarn add @eluan/core @eluan/tokens
pnpm add @eluan/core @eluan/tokens
bun add @eluan/core @eluan/tokens
```

### Setup

```tsx
// 1. Import styles (includes token CSS and component CSS)
import "@eluan/core/styles.css"

// 2. Import fonts for your theme
import "@eluan/tokens/fonts/eluan"

// 3. Set data attributes on your root element
// <html data-mode="light" data-theme="eluan" data-spacing="standard" data-curves="sweeping">
```

### Peer Dependencies

```json
{
  "react": "^18.0.0 || ^19.0.0",
  "react-dom": "^18.0.0 || ^19.0.0"
}
```

### All Component Imports

```tsx
import {
  Accordion,
  Avatar,
  Badge,
  Button,
  Calendar,
  Card,
  Checkbox,
  Command,
  DatePicker,
  Dialog,
  Drawer,
  DropdownMenu,
  Input,
  NavigationDrawer,
  Popover,
  Select,
  Sheet,
  Table,
  Tabs,
  Tooltip,
  TreeView,
  Typography,
} from "@eluan/core"
```

### Individual Component Imports

Every core component also has a package subpath entry so consumers can import only the module they need:

```tsx
import { Button } from "@eluan/core/button"
import { Header } from "@eluan/core/header"
```

### Using CSS Variables

Components reference design tokens directly through CSS variables. Use plain CSS, inline styles, or StyleX objects:

```tsx
<div
  style={{
    backgroundColor: "var(--container-bg)",
    color: "var(--container-fg)",
    padding: "var(--spacing-md)",
    borderRadius: "var(--curves-container)",
  }}
/>
```

### Key Dependencies

Components are authored with **StyleX** — atomic, type-safe styles compiled at build time. There is no Tailwind, no CVA, and no runtime `className` merging (`cn`).

| Dependency | Purpose |
|-----------|---------|
| StyleX (`@stylexjs/stylex`) | Component styling (compile-time, type-safe) |
| Radix UI | Headless accessible primitives (accordion, dialog, popover, select, etc.) |
| Lucide React | Icon library |
| react-day-picker v9 | Calendar component |
| cmdk | Command palette |
| embla-carousel-react | Carousel |
| Tiptap | Rich text editor |
| Sonner | Toast notifications |
| Prism (`prismjs`) | Code block syntax highlighting |
| date-fns | Date utilities |

### Storybook

```bash
# From monorepo root
pnpm storybook

# From packages/core directly
pnpm storybook    # port 6006
```

The Storybook toolbar lets you switch between all modes, themes, spacing scales, and curve scales in real time. Theme fonts are loaded on demand as you switch. Type is viewport-fluid, so resizing the canvas is enough to see the whole scale move.

---

## `@eluan/native`

React Native components that share the same token system as `@eluan/core`.

> **Not yet published.** `@eluan/native` is currently private (`private: true`) and is not on npm. This section documents its API for when it ships.

### Peer Dependencies

```json
{
  "react": "^18.0.0 || ^19.0.0",
  "react-native": ">=0.70.0 <0.80.0"
}
```

### All Imports

```tsx
import {
  // All @eluan/tokens exports are re-exported
  primitiveColors, themes, modes, spacing, radius,
  type Theme, type Mode,

  // -- Core Components --
  Button,
  Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter,

  // -- Navigation --
  BackButton,
  BottomTabBar,                // + TabItem type
  BottomSheet,

  // -- Layout --
  SafeAreaView, SafeAreaProvider, SafeAreaInsetsConsumer, useSafeAreaInsets,
  ScrollView, KeyboardAwareScrollView, ScrollViewWithHeader,
  HorizontalScrollView, EmptyScrollView,

  // -- Lists --
  ListItem, SectionHeader, NativeList, NativeSectionList,
  SwipeableListItem,           // + SwipeAction type
  usePullToRefresh,
  RefreshableScrollView, RefreshableFlatList, RefreshableSectionList,

  // -- Forms & Inputs --
  Input, PasswordInput, SearchInput,
  TextArea,
  Checkbox, CheckboxGroup,
  Switch, LabeledSwitch,
  Radio, RadioGroup,           // + RadioOption type
  Slider, RangeSlider,
  NativePicker,                // + PickerOption type
  MediaPicker,                 // + MediaItem type
  VoiceInput, VoiceInputInline,

  // -- Display --
  Avatar, AvatarGroup,
  Badge, NotificationBadge,
  Progress, CircularProgress, IndeterminateProgress,
  Spinner, DotsLoader, PulseLoader,
  Skeleton, SkeletonText, SkeletonAvatar, SkeletonCard, SkeletonListItem, SkeletonGroup,
  Separator, LabeledSeparator, Divider, Spacer,

  // -- Feedback --
  Alert, InlineAlert, AlertBanner,
  Toast, ToastProvider, useToast, useToastActions,
  ActionSheet, useActionSheet,  // + ActionSheetOption type

  // -- Utilities --
  createThemedStyles,           // Factory for themed StyleSheets
  hslToRgb,                     // HSL to rgb() for RN compatibility
} from "@eluan/native"
```

### Themed Styles

React Native doesn't support CSS variables. Use `createThemedStyles` to create color-scheme-aware StyleSheets using the token primitives:

```tsx
import { createThemedStyles } from "@eluan/native"

const useStyles = createThemedStyles((tokens, colorScheme) => ({
  container: {
    backgroundColor: colorScheme === "dark"
      ? tokens.colors.mono[900]
      : tokens.colors.mono[0],
    padding: tokens.spacing[16],
    borderRadius: tokens.radii[8],
  },
  title: {
    fontSize: tokens.fontSizes.lg,
    fontWeight: tokens.fontWeights.medium,
  },
}))

function MyComponent() {
  const styles = useStyles("light")  // or "dark"
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello</Text>
    </View>
  )
}
```

---

## `@eluan/theme-generator`

A published CLI (and programmatic API) that generates an accessibility-checked Eluan theme from one to three accent colors and a grey: a tinted grey ramp, the accent as picked, and status and chart colors for light, dim and dark mode. Contrast is validated (and auto-corrected) against a configurable minimum ratio.

### Install

```bash
npm install -D @eluan/theme-generator
```

### CLI

```bash
# Generate from an accent color
npx eluan-theme generate --accent "#FF4A2C" --name ocean --out ./tokens

# Interactive mode (prompts for accents, name, output)
npx eluan-theme generate
```

Flags: `--accent <hex>` (1–3, repeat the flag for multiple), `--name`, `--out`, `--min-contrast` (default `4.5`), `--neutral <hex|none>` (the colour the greys are tinted toward; defaults to the first accent), `--neutral-tint` (tint strength, `0`–`1`), `--dark-lift` (default `0.08`), `--dim-chroma` (default `0.8`), `--config <path>`. A `eluan-theme.config.json` in the project root is picked up automatically; CLI flags override it.

### Programmatic

```ts
import { generateTheme } from "@eluan/theme-generator"

const result = generateTheme({
  accents: ["#FF4A2C"],
  themeName: "ocean",
  minContrast: 4.5,
  neutralTintRatio: 0.04,
})

result.customTheme        // { name, extends: "eluan", css }: pass to <EluanProvider customThemes={[…]} />
result.createThemeOptions // { tokens, modes: { dim, dark } }: spread into createTheme() from @eluan/core
result.css.theme          // standalone CSS for every mode, scoped to [data-theme="ocean"]
```

A generated theme is small on purpose. It states the grey ramp (`--color-neutral-0` to `--color-neutral-950`), the primary action tokens, `--interactive-accent` (the focus color's input, solved to clear 3:1 in every mode; derived from the accent when you give one accent), and the status and chart colors (each status on its own fixed hue, so they stay distinct whatever the accent), per mode. Step 500 of the accent ramp is the color you picked (when its OKLCH lightness is between 0.45 and 0.90), and the primary button uses it unchanged in light, dim and dark. The derived tokens (`--container-*`, `--interactive-*`, `--action-secondary-*`, `--action-tertiary-*`, `--action-ghost-*`, `--backgrounds-*`, `--foregrounds-*`) are not in the output unless a contrast correction moved one: the base `eluan` theme builds them from the ramp and the accent. If you need every token's value for a mode, `compileResolvedTokens(semanticMap, primitives, mode)` (with that mode's primitives: `result.primitives`, `primitivesDim` or `primitivesDark`) returns them.

Options: `accents` (1 to 3), `neutral` (a hex or `"none"`: the color the greys are tinted toward; defaults to the first accent), `neutralTint` (strength, 0 to 1), `neutralTintRatio` (default `0.04`, used when neither of the previous two is set), `minContrast` (default `4.5`), `darkLift` (default `0.08`; brightens status and chart colors in dark, not the primary action) and `dimChroma` (default `0.8`; quiets status and chart colors in dim). See the [package README](packages/theme-generator) for the details.

### In the browser

The programmatic entry imports nothing from Node, so it works in a client component — accents in, theme out, live. (A `check:browser` script bundles the built entry for the browser platform in CI to keep it that way.)

```tsx
"use client"

import { generateTheme } from "@eluan/theme-generator"

const result = generateTheme({
  accents: [userPickedHex],
  themeName: "live",
  minContrast: 4.5,
  neutralTintRatio: 0.04,
})

// Inject the compiled CSS (put data-mode on the same element as data-theme)…
const style = document.createElement("style")
style.textContent = result.css.theme
document.head.append(style)
document.documentElement.dataset.theme = "live"

// …or take the token maps for every mode straight to createTheme()
const { tokens, modes } = result.createThemeOptions // modes: { dim, dark }
```

Generation is synchronous and takes a couple of milliseconds; debounce it if you drive it from a live color input. Only the `eluan-theme` CLI touches the filesystem.

---

## Token Reference

### Modes

Control the color scheme. Set via `data-mode` on the root element.

| Mode | Description |
|------|-------------|
| `light` | White cards on a paper ground (step 50 of the grey ramp), ink text (step 800). Default. |
| `dim` | A soft light mode: the same grey ramp, read deeper. It has no ramp or palette of its own. |
| `dark` | Ground at step 950, cards at 900, raised controls at 800, light text. |

All three are built from the theme's one grey ramp, `--color-neutral-0` to `--color-neutral-950` (in the built-in theme these alias `--color-concrete-*`). Each mode also sets `--borders-primary` (the hairline) and `--borders-secondary` (the border of a field or control).

### Themes

Control the visual identity. Set via `data-theme` on the root element.

| Theme | Character | Heading Font | Body Font |
|-------|-----------|-------------|-----------|
| `eluan` | Concrete greys (a warm, faintly green grey ramp) with blaze orange `#FF5100` as the accent | Inter | Inter |

`eluan` is the only built-in theme. Everything else is yours: `createTheme()` from `@eluan/core` overrides tokens on top of it, and [`@eluan/theme-generator`](packages/theme-generator) builds an accessible theme from your accent colors.

A theme changes color only, never the look. There is one look and no style to choose; it comes from schema tokens that follow the theme and the mode:

- The page is a paper ground (`--backgrounds-page`).
- Cards and tables are flat: a surface fill plus a hairline, no shadow (`--container-bg`, `--container-border`).
- Controls (buttons, select triggers, the selected segment) are raised capsules (`--interactive-bg-raised`, `--elevation-control`: a ring and a light 0 1px 2px drop).
- Filled buttons are lit: the primary in the accent, the destructive in a solid deep red (Torch Red 700, darker than the accent), each with a 1px edge a step darker than its fill, under a top-to-bottom sheen with one light 0 1px 2px drop (`--elevation-control-solid-sheen`, `--elevation-control-solid`). The secondary button is the accent as a border and text (one colour), the tertiary a flat accent tint with a faint accent border; in dark both take the surface they sit on (`--action-secondary-bg` and `--action-tertiary-bg-base` are transparent there), and the secondary is flat, with no sheen or drop. The primary accent is the accent as picked, the same color in light, dim and dark, with white text (about 3.3:1 on the built-in orange, an intentional exception to the 4.5:1 text floor).
- Inputs and the tracks of switches, sliders and segmented controls are recessed (`--interactive-bg-field`, `--interactive-bg-well`, `--elevation-field`, `--elevation-well`).
- Menus, popovers, toasts and dialogs float on elevation levels.

Switches, checks, radios, sliders, progress and the chosen calendar day take the accent. Keyboard focus (`--interactive-border-focus`, and `--elevation-focus` around a field) takes the theme's second accent, `--interactive-accent` (teal in `eluan`), and falls back to the accent when a theme has none. A selected row, tree node, page or pressed toggle is quiet instead: `--interactive-bg-selected` and `--interactive-fg-selected`.

### Spacing Scales

Control information density. Set via `data-spacing` on the root element.

| Scale | Character | Semantic range (xxs - 4xl) | Control height (`--size-lg`) |
|-------|-----------|---------------------------|------------------------------|
| `compact` | Tight, dense | 0px - 32px | 28px |
| `standard` | Balanced | 2px - 64px | 36px |
| `wide` | Spacious, breathable | 4px - 80px | 44px |

Density changes spacing (`--spacing-*`) and sizes (`--size-*`) only. It does not change text: font size, line height and tracking belong to the typeset axis.

### Curve Scales

Control how round surfaces are. Set via `data-curves` on the root element.

| Scale | `--curves-container` (standard density) | `--curves-*` range (xxs - xl) |
|-------|------------------------------------------------------|-------------------------------|
| `sharp` | 6px | 1px - 8px |
| `slight` | 12px | 1px - 14px |
| `sweeping` (default) | 20px | 2px - 24px |

All three are part of the curves scale: `--curves-xxs` … `--curves-xl` for small inner parts, `--curves-container` for cards, tables, dialogs and panels (it steps down in compact and up in wide), and `--curves-control` for controls, which are always capsules whatever the curves setting.

### Typeset

Control type size. Set via `data-typeset` on the root element, or leave it off for fluid type.

| Value | Behavior |
|-------|-----------|
| absent (`defaultTypeset="auto"`, the default) | Fluid: every step follows the viewport |
| `small` / `medium` / `large` | Pins one column of the fluid scale |
| `app` | Whole-pixel scale for app screens: 11, 12, 13, 14, 16, 20, 24, 28, 32, 40px |

### Color Palettes (Layer 1)

21 primitive palettes, each with 11 shades (50-950). Mono and concrete have an additional `0` shade (pure white).

`blazeorange` `bluechill` `blueribbon` `bostonblue` `cerise` `concrete` `crimson` `electriclime` `electricviolet` `forestgreen` `gossamer` `lochmara` `maitai` `mono` `purpleheart` `redviolet` `rockspray` `seagreen` `teak` `torchred` `violeteggplant`

### Component Token Categories (Layer 3)

These are the semantic token groups that each theme maps to its own color palette. State variants include combinations of bg, border, fg with hover, active, selected, disabled, alt, inverse suffixes.

| Category | Purpose | Variable Count |
|----------|---------|---------------|
| `container-*` | Card, panel, surface backgrounds | 9 |
| `interactive-*` | Inputs, selects, form controls | 18 |
| `action-primary-*` | The `default` button, CTAs | 12 |
| `action-secondary-*` | The `secondary` button (accent border and label) | 4 |
| `action-tertiary-*` | The `tertiary` button (accent tint, accent label) | 6 |
| `action-ghost-*` | The `ghost` button (ink, a fill on hover) | 3 |
| `action-neutral-*` | The Toast's cancel button | 3 |
| `destructive-*` | Delete, remove, error | 15 |
| `cautionary-*` | Warnings | 9 |
| `informative-*` | Info, help | 9 |
| `positive-*` | Success, confirmation | 9 |
| `important-*` | Critical, high-priority | 9 |
| `dataviz-*` | Charts (8 color series) | 24 |

---

## Publishing

Three of the four packages — `@eluan/tokens`, `@eluan/core`, and `@eluan/theme-generator` — are published to npm under the `@eluan` scope. `@eluan/native` is currently private (`private: true`) and is not published.

```bash
# Version packages (via changesets)
pnpm version-packages

# Publish to npm
pnpm release
```

Ensure you build before publishing: `pnpm build` (handles correct build order).

---

## Development Tips

### Adding a New Component to Core

1. Create `packages/core/src/components/my-component.tsx`
2. Export from `packages/core/src/index.ts`: `export * from "./components/my-component"`
3. Create stories: `packages/core/src/components/my-component.stories.tsx`
4. Style with StyleX (`stylex.create` / `stylex.props`), referencing design tokens as `var(--token)` values
5. Pattern: Radix UI primitive (where behavior is needed) + a `stylex.create` style map + `React.forwardRef`

Reference implementation: [`packages/core/src/components/button.tsx`](./packages/core/src/components/button.tsx).

```tsx
import * as React from "react"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  base: {
    backgroundColor: "var(--container-bg)",
    color: "var(--container-fg)",
    borderRadius: "var(--curves-container)",
    padding: "var(--spacing-md)",
  },
})

export interface MyComponentProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style"> {}

const MyComponent = React.forwardRef<HTMLDivElement, MyComponentProps>(
  (props, ref) => (
    <div ref={ref} {...props} {...stylex.props(styles.base)} />
  )
)
MyComponent.displayName = "MyComponent"

export { MyComponent }
```

### Token Variable Rules

Always check `packages/tokens/src/themes.css` for actual variable names. Never assume a variable exists.

```tsx
// CORRECT: use the actual variable name from themes.css inside stylex.create
color: "var(--interactive-fg-alt)"
backgroundColor: "var(--container-bg)"
borderColor: "var(--container-border-alt)"

// WRONG: guessing variable names
color: "var(--interactive-text)"          // doesn't exist
backgroundColor: "var(--container-background)"  // it's --container-bg
```

---

## License

MIT
