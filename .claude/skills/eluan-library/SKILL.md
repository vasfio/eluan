---
name: eluan-library
description: Use when working on the Eluan design system itself in this repo, changing or adding components in @eluan/core, tokens, the theme generator or @eluan/native. Covers the three-layer token architecture, the StyleX authoring pattern, component and API conventions, and build, test and lint for contributors. For building app UI with Eluan, use the shipped consumer skill in skills/eluan/SKILL.md instead.
---

# Eluan Design System (contributors)

This is the contributors' skill for the Eluan repo. The skill that ships to apps in `@eluan/core` is `skills/eluan/SKILL.md`: read that one, not this, when the task is to build or review app UI with Eluan, and keep consumer-facing rules there.

Eluan is a React design system distributed as a pnpm-workspace monorepo. Consumers install `@eluan/core` (UI and marketing components) and `@eluan/tokens` (tokens/CSS). `Header`, `HeaderNavigation`, and `Footer` are `@eluan/core` components; native-only components live in `@eluan/native`. Components are styled with **StyleX** and consume semantic **CSS custom properties** — there is no utility-class framework in this repo.

This skill is the source of truth for: the component inventory, the token architecture, the StyleX authoring pattern, the consumer setup pattern (`EluanProvider`), how to define a custom theme (`createTheme`), and the conventions to follow when modifying or extending the library.

## When this skill applies

Trigger on any of:
- Imports from `@eluan/*` packages
- Mentions of `EluanProvider`, `useEluanTheme`, `createTheme`, `loadThemeFonts`
- Component names from the inventory below (e.g. "the Calendar component", "the Toast toaster", "Tree View")
- CSS-variable names like `--container-bg`, `--interactive-fg-selected`, `--action-primary-bg-hover`, etc.
- The `data-theme="eluan"` (or custom theme) attribute or `data-mode`, `data-spacing`, `data-curves`, `data-typeset`
- Authoring or editing a StyleX component (`stylex.create`, `stylex.props`, `stylex.keyframes`) that references Eluan tokens

## When this skill does NOT apply

- Generic React questions unrelated to Eluan
- shadcn/ui questions — Eluan **was** shadcn-derived but has diverged completely: it no longer ships utility class names like `bg-primary` or `text-foreground`, and it no longer uses any className-composition or variant helper. Style with StyleX and the token variables.

---

## Architecture in 60 seconds

Three layers of CSS custom properties, activated by attributes on `<html>`:

```
primitives.css   → --color-concrete-300, --color-blazeorange-500 …  (raw values)
   ↑ referenced by
modes.css        → --backgrounds-tertiary, --foregrounds-primary, --borders-primary …  (light/dim/dark)
   ↑ referenced by
themes.css       → --container-bg, --interactive-bg-active, --action-primary-bg-hover … (semantic — what components use)
```

Two things sit around those layers:

- **The grey ramp.** `themes.css` also sets `--color-neutral-0` … `--color-neutral-950` (in `eluan` these alias `--color-concrete-*`), and `modes.css` builds every mode from that one ramp. Light: cards white, ground paper (step 50), text ink (step 800). Dark: ground step 950, cards 900, raised controls 800. Dim is a soft light mode read deeper on the same ramp; it has no ramp or palette of its own. Each mode also sets `--borders-primary` (the hairline) and `--borders-secondary` (the border of a field or control).
- **The look** (derived tokens in `styles.css`). One fixed look, no style axis and nothing to choose. Its tokens are ordinary schema tokens (`--backgrounds-*`, `--interactive-*`, `--action-*`, `--elevation-*`); they say what is flat, raised, lit and recessed, and name no colour: the page is a paper ground (`--backgrounds-page`); cards and tables are flat, a surface fill plus a hairline with no shadow (`--container-bg`, `--container-border`); controls (buttons, select triggers, the selected segment) are raised capsules (`--interactive-bg-raised`, `--elevation-control`); the primary button is the one lit thing (the accent with a glow); inputs and the tracks of switches, sliders and segmented controls are recessed (`--interactive-bg-field`, `--interactive-bg-well`, `--elevation-field`, `--elevation-well`); menus, popovers, toasts and dialogs float on the elevation levels in `modes.css`. A theme changes colour only, never the look.

Active scope is set via attribute selectors — components don't have to know about the layers, they only read the **semantic** tokens through `var(--…)`:

```html
<html
  data-theme="eluan"              <!-- "eluan" | <custom theme name> -->
  data-mode="light"               <!-- "light" | "dim" | "dark" -->
  data-spacing="standard"         <!-- "compact" | "standard" | "wide" -->
  data-curves="sweeping"          <!-- "sharp" | "slight" | "sweeping" -->
  data-typeset="large"            <!-- "app" | "small" | "medium" | "large"; OMIT for fluid -->
>
```

Spacing density adjusts every `--spacing-*` and `--size-*` token (a control is 28 / 36 / 44px tall in compact / standard / wide) and nothing else. It does not change text: font size, line height and tracking belong to the typeset axis.

Curves (`curves.css`) is the one corner scale: `--curves-xxs` … `--curves-xl` for small inner parts, `--curves-container` for cards, tables, dialogs and panels (6px sharp, 12px slight, 20px sweeping at standard density, stepping down in compact and up in wide), and `--curves-control` for buttons, inputs, selects, segmented controls, chips and switches. `data-curves` sets the first two; `--curves-control` is always a capsule, whatever the curves setting. The default is `sweeping`.

`data-typeset` is the odd one out: leave it **off** (the Provider's default `typeset="auto"`) and type sizes stay viewport-fluid via `clamp()`. Setting it to `small`, `medium` or `large` pins the whole scale — or any subtree — to one static column; `app` pins the whole-pixel scale for app screens (11, 12, 13, 14, 16, 20, 24…).

There is **exactly one built-in theme**: `eluan`, concrete greys (a warm, faintly green grey ramp, `--color-concrete-*`) with blaze orange `#FF5100` as the accent. Everything else is a consumer theme defined with `createTheme()` (or generated with `@eluan/theme-generator`) — that consumer themeability is the point of the system, so never propose adding a second built-in theme to the library. The previously shipped `industrial-retro`, `lime`, `bold`, `beige`, and `funky` themes were removed. Don't reference them.

Where the accent goes: the primary action is the accent as picked, the same colour in light, dim and dark, with white text (about 3.3:1 on the built-in orange, an intentional exception to the 4.5:1 text floor). Switches, checks, radios, sliders, progress, the chosen calendar day and the focus ring (`--interactive-border-focus`) take the accent. A selected row, tree node, page or pressed toggle is quiet: `--interactive-bg-selected` and `--interactive-fg-selected`.

---

## Consumer setup (the standard pattern)

A single stylesheet import pulls in everything — `@eluan/core/styles.css` already `@import`s `@eluan/tokens/css`, so consumers do **not** need a second tokens import.

```tsx
// app entry (e.g. main.tsx, _app.tsx, layout.tsx)
import "@eluan/core/styles.css"

import { EluanProvider } from "@eluan/core"

export default function App() {
  return (
    <EluanProvider
      defaultTheme="eluan"
      defaultMode="light"
      defaultSpacing="standard"
      defaultCurves="sweeping"
      defaultTypeset="auto"
    >
      <Routes />
    </EluanProvider>
  )
}
```

`EluanProvider` writes the four `data-*` attributes on `<html>` (configurable via `target` prop), lazy-loads the active theme's fonts via `loadThemeFonts()`, persists user choices to `localStorage` (`eluan:theme`, `eluan:mode`, `eluan:spacing`, `eluan:curves`), and follows OS `prefers-color-scheme` until the user picks a mode.

To read or change values from anywhere:

```tsx
import { useEluanTheme } from "@eluan/core"

const { theme, mode, spacing, curves, typeset, setTheme, setMode, setSpacing, setCurves, setTypeset } = useEluanTheme()
```

### Avoiding flash-of-wrong-theme on SSR

Inject this inline script in `<head>` before the app script so the data-attributes are set before hydration:

```html
<script>
(function () {
  try {
    var html = document.documentElement
    var t = localStorage.getItem("eluan:theme")
    var m = localStorage.getItem("eluan:mode")
    var s = localStorage.getItem("eluan:spacing")
    var c = localStorage.getItem("eluan:curves")
    var y = localStorage.getItem("eluan:typeset")
    if (t) html.setAttribute("data-theme", t)
    if (m) html.setAttribute("data-mode", m)
    if (s) html.setAttribute("data-spacing", s)
    if (c) html.setAttribute("data-curves", c)
    if (y && y !== "auto") html.setAttribute("data-typeset", y)
  } catch (e) {}
})()
</script>
```

For Next.js: render via `next/script` with `strategy="beforeInteractive"`.

---

## Custom themes (`createTheme`)

CSS doesn't support selector-level inheritance, so a custom theme can't simply override a few tokens and inherit the rest by name. Eluan solves this with a two-attribute trick: when a custom theme is active, the Provider sets BOTH `data-theme=<base>` AND `data-theme-custom=<name>`. The base activates all base tokens; the custom selector overrides only what you provide.

```tsx
import { createTheme, EluanProvider } from "@eluan/core"

const acme = createTheme({
  name: "acme",                  // must start with a letter; letters, digits, hyphens
  extends: "eluan",              // optional — the only built-in, and the default
  tokens: {
    "--font-heading": '"Acme Display", serif',
    "--font-body":    '"Acme Sans", sans-serif',
    "--action-primary-bg":       "#4f46e5",
    "--action-primary-bg-hover": "#4338ca",
    "--container-bg": "#fafafa",
    // …only the tokens you want to change
  },
})

<EluanProvider customThemes={[acme]} defaultTheme="acme">…</EluanProvider>
```

Behind the scenes: `createTheme` returns `{ name, extends, css }` where `css` is a `[data-theme-custom="<name>"] { ... }` block. The Provider injects all custom themes' CSS into a single `<style id="eluan-custom-themes">` element appended to `<head>`.

`setTheme("acme")` then works exactly like `setTheme("eluan")`.

For values that differ by mode, add `modes: { dark: { … } }` (or `dim`); each becomes a `[data-theme-custom="<name>"][data-mode="<mode>"]` rule layered after the base one. `@eluan/theme-generator` returns a generated theme in this shape already: `generateTheme(…).customTheme` (`extends: "eluan"`) goes straight into `customThemes` and covers light, dim and dark, and `createThemeOptions` (`{ tokens, modes: { dim, dark } }`) spreads into `createTheme()`.

A generated theme states only the grey ramp (`--color-neutral-0` … `--color-neutral-950`), the primary action tokens, `--interactive-accent` (the focus colour's input: the second accent, or one derived from the first, at the step whose focus ring clears 3:1 in every mode), and the status and chart colours (each on its own fixed hue, nudged off the accent), per mode. The grey-derived tokens (`--container-*`, `--interactive-*`, `--action-secondary-*`, `--action-tertiary-*`, `--action-ghost-*`, `--backgrounds-*`, `--foregrounds-*`) are not in the output unless a contrast correction moved one: the base theme builds them from the ramp and the accent. Step 500 of the accent ramp is the picked colour (when its OKLCH lightness is between 0.45 and 0.90). Options: `accents` (1 to 3), `neutral` (a hex or `"none"`: the colour the greys are tinted toward; defaults to the first accent), `neutralTint` (0 to 1 strength), `neutralTintRatio` (default 0.04, used when neither of the previous two is set), `minContrast` (default 4.5), `darkLift` (default 0.08; brightens status and chart colours in dark, not the primary action) and `dimChroma` (default 0.8; quiets status and chart colours in dim). `compileResolvedTokens(semanticMap, primitives, mode)` (with that mode's primitives: `result.primitives`, `primitivesDim` or `primitivesDark`) returns every token's value for a mode when something needs them all.

---

## Component inventory (`@eluan/core`)

There are **74 component modules** in `packages/core/src/components`. Every module exports its `*Props` type(s) alongside the component, so `React.ComponentProps<typeof X>` is rarely needed. Import any of these from `@eluan/core` (or via the `@eluan/core/<name>` subpath):

**Forms / inputs**
`Button` · `Input` (auto-icon by `type="search|email|password|tel|url"`, plus `icon` and `trailing` props for custom leading/trailing; `validationTone="none|positive|destructive"`) · `Textarea` · `Select` (Radix-based) · `MultiSelect` · `Command` (cmdk-based — the Combobox / command-palette primitive) · `Checkbox` · `CheckboxGroup` (with `CheckboxGroupItem`) · `RadioGroup` (with `RadioGroupItem`) · `Switch` · `Slider` · `Toggle` · `ToggleGroup` (with `ToggleGroupItem`) · `SegmentedControl` (with `SegmentedControlItem`) · `Fieldset` · `FormLabel` (also exports `Label`, `FormDescription`, `FormMessage`) · `EmailInput` · `PasswordInput` · `PhoneInput` (uses the `countries-list` package — full country list, common short names, dial codes) · `NumberInput` · `DecimalInput` · `SearchInput` (with `CommandSearch` and `AutocompleteSearch` variants) · `FileInput` · `CreditCardInput` (sub-components `CreditCardNumberInput`, `CreditCardExpiryInput`, `CreditCardCVVInput` — card logos use `fill="currentColor"` + `fillRule="evenodd"` for transparent internal cutouts) · `InputOTP` · `RichText` (TipTap v3 — `useEditorState` for a reactive toolbar)

**Date / time**
`Calendar` (react-day-picker v9 with custom Month/Year selects, external prev/next buttons, and a `data-range-complete` attribute trick for range-mode rounding) · `DatePicker` · `DatetimePicker` · `TimeInput`

**Display / data**
`Table` · `Card` · `Badge` (`microdot` size variant for status dots) · `Avatar` (with `AvatarBadge`, `AvatarStatus`, `AvatarWithStatus`) · `Progress` · `Skeleton` · `Spinner` · `Kbd` · `Banner` · `CodeBlock` · `Media` (with `Image`)

**Typography**
`Typography` — the front door to the fluid typeset. `variant` (`display|title|heading|subheading|lead|body|label|caption`) picks a step plus a family/weight and a default element (`h1`–`h4`, `p`, `span`); `step` re-sizes any variant to any of the 10 rungs; `size` (`xs`–`5xl`) sizes it by a `--font-size-*` alias instead (each alias is one step, the same in every density); `tone` is `default|muted|inverse`, `positive|destructive` for status text, `interactive|interactive-muted` for text on a control you build, or `inherit` for text inside a coloured parent; also `as`, `asChild`, `weight` (`thin|extralight|light|normal|medium|semibold|bold|extrabold|black` — Inter is loaded as a variable font, so every weight is a real face), `family`, `tone`, `align`, `truncate`, `tabular` (tabular figures for numbers in columns). Every variant sets `font-size`, `line-height` and `letter-spacing` from the same step, so heading tracking always matches the size.

**Navigation / structure**
`Accordion` · `Breadcrumb` · `Carousel` · `Pagination` · `Tabs` · `NavigationMenu` (Radix navigation-menu wrapper) · `NavigationDrawer` (requires `NavigationDrawerProvider`; `NavigationDrawerLayout` gives a sidebar+content shell) · `Stepper` · `TreeView` · `Menubar`

**Overlays / popovers**
`Dialog` (with `layout="command"` for command-palette content) · `Sheet` · `Drawer` (vaul-based) · `Popover` · `ActionPopover` · `Tooltip` · `HoverCard` · `DropdownMenu` · `ContextMenu` · `Toast` (Sonner-based toaster; Eluan token styling is applied through global class hooks — `eluan-toaster`, `eluan-toast`, … — owned by the stylesheet, plus an inline `--border-radius: var(--curves-lg)`)

**Layout primitives** (lay pages out from tokens; see `docs/layout.md`)
`Stack` (vertical flow, `gap` default `md`) · `Row` (horizontal, centred, `justify="between"`, `wrap`, `inline`) · `Grid` (`cols`: a count 1–12, a raw template, or per breakpoint `{ base: 1, m: 2, l: 4 }` using the token breakpoint names) · `Box` (`pad`/`padX`/`padY`, `grow`, `shrink={false}`, `height`/`minHeight` `full|screen`, `position` `relative|absolute`, `inset` `fill|top|bottom` (implies absolute), `overflow` `hidden|auto`) · `Icon` (sizes an svg child to a `--size-*` step, `after` for a trailing gap, `tone` from Typography's tones, default `inherit`) · `VisuallyHidden`. `gap` and `pad*` take `--spacing-*` step names (`"none"`…`"4xl"`), never px; Stack/Row/Grid take Box's props (one shared `splitBoxProps` in `layout-shared.ts`); all take `as` and `asChild`. Widths, hover effects and animation aren't props: they go on the app's own element (nested, or through `asChild`). Typography and Icon share one tone map in `tone-shared.ts`. Child rules StyleX can't express (grid children `min-width: 0`, Icon's svg at 100%) live in `globals.css` `@layer base` behind `eluan-grid` / `eluan-icon` class hooks.

**Layout / utilities**
`Separator` (defaults to `decorative={true}` — pass `decorative={false}` to render with `role="separator"`) · `ScrollArea` · `AspectRatio` · `Collapsible`

**Marketing / page**
`Header` (exports `NavItem`) · `Footer` (with `FooterLink`, `FooterSocialLink`, `FooterBrand`, `FooterStagger`)

**Provider & helpers**
`EluanProvider` · `useEluanTheme()` · `createTheme()`

> Removed components — do **not** reference them: `AlertDialog`, `Timeline`, `Resizable`, `Sidebar`. There is no separate `Combobox` component; use `Command`.

### Re-exported from `@eluan/tokens`

`themes`, `modes`, `spacingScales`, `curveScales`, `themeFonts`, `loadThemeFonts`, `typeset`, `typesetAnchors`, `typesetSteps`, `lineHeightSteps`, `letterSpacingSteps`, `resolveTypesetSize`, and the types `Theme`, `Mode`, `SpacingScale`, `CurveScale`, `TypesetStep`, `TypesetViewport`. Consumers should import these from `@eluan/core` to avoid a separate dep.

---

## StyleX authoring pattern (the shape every component follows)

Components are authored with `@stylexjs/stylex`. Styles are declared once with `stylex.create`, variant/size matrices are modeled as **lookup maps**, and styles are applied by spreading `stylex.props(...)`. `button.tsx` is the canonical reference. The shape:

```tsx
import * as React from "react"
import * as stylex from "@stylexjs/stylex"

export type ThingVariant = "default" | "destructive" | "outline"
export type ThingSize = "default" | "sm" | "lg"

export interface ThingProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style"> {
  variant?: ThingVariant
  size?: ThingSize
  fullWidth?: boolean
}

const styles = stylex.create({
  base: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: "var(--curves-control)",
    fontSize: "var(--font-size-sm)",
    gap: "var(--spacing-xs)",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": { opacity: 0.5, pointerEvents: "none" },
  },
  variantDefault: {
    backgroundColor: "var(--action-primary-bg)",
    color: "var(--action-primary-fg)",
    ":hover": { backgroundColor: "var(--action-primary-bg-hover)" },
  },
  variantDestructive: {
    backgroundColor: "var(--destructive-bg)",
    color: "var(--destructive-fg)",
    ":hover": { backgroundColor: "var(--destructive-bg-hover)" },
  },
  variantOutline: {
    backgroundColor: "transparent",
    borderColor: "var(--action-secondary-border)",
    borderStyle: "solid",
    borderWidth: 1,
    color: "var(--action-secondary-fg)",
  },
  sizeDefault: { height: "var(--size-lg)", paddingInline: "var(--spacing-md)" },
  sizeSm: { height: "var(--size-md)", fontSize: "var(--font-size-xs)" },
  sizeLg: { height: "var(--size-xl)", paddingInline: "var(--spacing-xl)" },
  fullWidth: { width: "100%" },
})

// Variant / size lookup maps — typed with `satisfies` so every union key is covered.
const variantStyles = {
  default: styles.variantDefault,
  destructive: styles.variantDestructive,
  outline: styles.variantOutline,
} satisfies Record<ThingVariant, stylex.StyleXStyles>

const sizeStyles = {
  default: styles.sizeDefault,
  sm: styles.sizeSm,
  lg: styles.sizeLg,
} satisfies Record<ThingSize, stylex.StyleXStyles>

const Thing = React.forwardRef<HTMLButtonElement, ThingProps>(
  ({ variant = "default", size = "default", fullWidth = false, ...props }, ref) => (
    <button
      ref={ref}
      {...props}
      {...stylex.props(
        styles.base,
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && styles.fullWidth   // conditional styles pass a falsy value when off
      )}
    />
  )
)
Thing.displayName = "Thing"

export { Thing }
```

Key rules this pattern encodes:

- **`stylex.props(...)` is spread onto the element** (`{...stylex.props(a, b, cond && c)}`), never assigned to `className`/`style` by hand. Conditionals are passed inline; a falsy entry is ignored.
- **Variant/size maps use `satisfies Record<Union, stylex.StyleXStyles>`** so adding a union member without a matching style is a type error.
- **Tokens are referenced as plain `var(--…)` strings** inside StyleX property values — `backgroundColor: "var(--container-bg)"`, `height: "var(--size-lg)"`, `borderRadius: "var(--curves-control)"`.
- **Pseudo-classes and attribute/media selectors are nested objects**: `":hover"`, `":focus-visible"`, `":disabled"`, `"[data-state=open]"`, `"@media (min-width: 640px)"`.

### Reduced-motion gating

Animation uses `stylex.keyframes` for the frames and the **media-query object syntax** to neutralize motion under `prefers-reduced-motion` — no separate CSS file, no conditional class. From `spinner.tsx`:

```tsx
const spin = stylex.keyframes({
  to: { transform: "rotate(360deg)" },
})

const styles = stylex.create({
  root: {
    animationName: spin,
    animationTimingFunction: "linear",
    animationDuration: {
      default: "1s",
      "@media (prefers-reduced-motion: reduce)": "0.01ms",
    },
    animationIterationCount: {
      default: "infinite",
      "@media (prefers-reduced-motion: reduce)": 1,
    },
  },
})
```

### forwardRef / displayName / Props conventions

- **`React.forwardRef` for every public component** that renders an element; the ref reaches the underlying DOM node (or the Radix primitive).
- **`displayName` on every component** — either `Thing.displayName = "Thing"`, or `Thing.displayName = Primitive.displayName` for Radix-wrapped parts (see `dialog.tsx`).
- **Props interfaces/types are exported** (`export interface ThingProps`, `export type ThingVariant`) and **omit `className` and `style`** (`Omit<…, "className" | "style">`). Components are styling-closed: they do not accept or forward `className`/`style`, and tests assert those overrides are dropped. Consumers restyle through **tokens / themes**, not per-component class overrides.
- **Radix `asChild`** is forwarded when a component should render its child as the actual element (e.g. `<Button asChild><a href="…">…</a></Button>`).

---

## API vocabulary (post-unification)

The component APIs were unified in a breaking change. Use these vocabularies when adding or reviewing props:

- **Value callbacks are `onValueChange`.** Any control that emits its own value (CheckboxGroup, MultiSelect, InputOTP, PhoneInput, DatePicker, Calendar, FileInput, DecimalInput, CreditCardInput, DatetimePicker, …) exposes `onValueChange`. Native **event pass-throughs keep `onChange`** — e.g. `Input`, `Textarea`, and the specialized text inputs (`EmailInput`, `PasswordInput`) forward the raw `onChange` event and add their own `on*Change` where they compute something (e.g. `EmailInput`'s `onValidationChange`).
- **Tone variants are `informative | positive | caution | destructive`** (plus component-specific extras like `neutral`, `important`, `secondary`, `outline`, `default`). Note the token layer intentionally kept the longer name: the **`caution`** tone reads the **`--cautionary-*`** tokens (e.g. `Badge variant="caution"` → `backgroundColor: "var(--cautionary-bg)"`). Not every component carries every tone — `Button` has `destructive`/`caution`/`positive` but no `informative`; `Badge` and `Banner` add `informative`.
- **Sizes.** The component `size` prop is small and component-specific — typically `default` (the medium/base size) plus `sm` and `lg`, sometimes `xl` (`Spinner`), with icon-only sizes `icon | iconSm | iconXs | iconInline` on `Button` (and `iconSm` on `Toggle`). This is distinct from the **token scale steps** (`--size-*`, `--spacing-*`, `--font-size-*`) which use `xs / sm / md / lg / xl / 2xl …`. Don't assume a uniform `xs–xl` `size` prop across components — read the component's `*Size` union.

---

## Token reference (the names you'll actually use)

All tokens are CSS custom properties. In components, reference them as `var(--…)` string values inside StyleX property objects:

```tsx
const styles = stylex.create({
  panel: {
    backgroundColor: "var(--container-bg)",
    color: "var(--container-fg)",
    fontSize: "var(--font-size-sm)",
    borderRadius: "var(--curves-container)",
  },
})
```

### Containers (cards, popovers, table rows, etc.)
`--container-bg` · `--container-bg-alt` (subtle alternate) · `--container-fg` · `--container-fg-alt` (muted text) · `--container-fg-inverse` · `--container-border` · `--container-border-alt`

### Interactive surfaces (inputs, hoverable items)
`--interactive-bg-active` and `--interactive-fg-active` are the accent (they alias `--action-primary-bg` and `--action-primary-fg`): the fill of switches, checks, radios, sliders, progress and the chosen calendar day. A selected row, tree node, page or pressed toggle uses `--interactive-bg-selected` / `--interactive-fg-selected` instead.

`--interactive-bg` · `--interactive-bg-hover` · `--interactive-bg-active` · `--interactive-bg-selected` · `--interactive-bg-disabled` · `--interactive-bg-alt` · `--interactive-bg-alt2` · `--interactive-bg-inverse` · `--interactive-fg` · `--interactive-fg-hover` · `--interactive-fg-alt` (muted/icon color — also the leading-icon color in `Input`) · `--interactive-fg-active` · `--interactive-fg-selected` · `--interactive-fg-disabled` · `--interactive-fg-inverse` · `--interactive-border` · `--interactive-border-alt` · `--interactive-border-disabled`

### Action-primary (CTA buttons)
`--action-primary-bg` · `-bg-hover` · `-bg-active` · `-bg-selected` · `-bg-disabled` · `-bg-inverse` · `--action-primary-fg` · `-fg-active` · `-fg-selected` · `-fg-disabled` · `-fg-inverse` · `--action-primary-border`. The button reads `-bg`, `-bg-hover`, `-bg-active`, `-fg` and `-border`; the rest are theme outputs no component reads yet.

### One --action-* set per Button variant
Each Button variant reads only its own set, named for it: `default` → `--action-primary-*`; `secondary` → `--action-secondary-fg|border|bg|bg-hover|bg-active|sheen|shadow` (rest fill `--action-secondary-bg`: `--interactive-bg-raised` in light and dim, `transparent` in dark; in dark it is also flat, with no sheen or drop, and takes the surface it sits on); `tertiary` → `--action-tertiary-fg|bg|bg-hover|bg-active|border|border-hover`; `ghost` → `--action-ghost-fg|fg-hover|bg-hover`; `destructive` → `--destructive-solid-*`. Secondary and tertiary labels are the same accent mix but separate tokens. `--action-neutral-bg`, `--action-neutral-bg-hover` and `--action-neutral-fg` are the Toast's cancel button (no Button variant reads them). There are no `-selected`, `-disabled`, `-alt` or `-inverse` secondary/tertiary tokens: disabled buttons fade with opacity.

### Status / tone colors
`--positive-*`, `--cautionary-*`, `--destructive-*`, `--informative-*`, `--important-*` (each with `bg` / `bg-alt` / `bg-inverse` / `border` / `border-alt` / `fg` / `fg-alt` / `fg-strong` where defined). Reminder: the `caution` tone → `--cautionary-*`.

### Derived role tokens (`styles.css`)
Schema tokens built from other tokens, declared in `styles.css` per mode: `--backgrounds-page` (the page) · `--interactive-bg-selected` · `--interactive-fg-selected` · `--interactive-bg-current` · `--interactive-bg-raised` · `--interactive-bg-raised-hover` · `--interactive-bg-thumb` · `--interactive-bg-well` · `--interactive-fg-well` · `--interactive-bg-field` · `--interactive-border-field` · `--interactive-border-focus` · `--action-primary-border` · `--destructive-solid-border` · `--action-secondary-fg|border|bg|bg-hover|bg-active|sheen|shadow` · `--action-tertiary-fg|bg-base|bg|bg-hover|bg-active|border|border-hover` · `--action-ghost-fg|fg-hover|bg-hover` · `--elevation-control-sheen` · `--elevation-control-solid-sheen` · `--elevation-focus`. Their shadows are in `modes.css`: `--elevation-control`, `--elevation-control-solid` (filled buttons), `--elevation-thumb`, `--elevation-well`, `--elevation-field`. Components read these for their role (flat, raised, lit, recessed) instead of deciding for themselves. They follow the theme and the mode; a theme never sets them. Every token is in a family listed in `SCHEMA_FAMILIES` (`scripts/lint-tokens.mjs`); `pnpm lint` fails on any other.

### Base semantic aliases (mode layer)
`--backgrounds-primary|secondary|tertiary|quaternary|quinary`, `--foregrounds-primary|secondary|tertiary|quaternary|quinary` and `--borders-primary|secondary` (hairline; field and control border) — what theme tokens are built from, themselves built from the theme's grey ramp `--color-neutral-0` … `--color-neutral-950`. Components never read them (except `--backgrounds-page` and `--backgrounds-overlay`, which are derived): a custom theme sets the theme tokens, so a component on the mode layer would ignore it. Use the theme token instead, or add one.

### Data-viz palette
`--dataviz-1-main` · `--dataviz-1-tint` · `--dataviz-1-shade` (and `-2-` through `-8-`)

### Typography / spacing / sizing / curves
- Fonts: `--font-heading`, `--font-body`, `--font-mono` (theme-driven). Mono is **Paper Mono**, a variable font (wght 100–800) vendored inside `@eluan/tokens`; `eluan` uses Inter for heading + body.
- Typeset (the fluid type scale): `--font-size-step-6` … `--font-size-step-0` … `--font-size-step-neg3`. Every step interpolates with the viewport via a two-segment `clamp()` anchored at 480px / 748px / 1024px, so type resizes with no media queries in app code. `data-typeset="small|medium|large"` pins the scale to one column; `data-typeset="app"` pins the whole-pixel scale for app screens (11, 12, 13, 14, 16, 20, 24, 28, 32, 40px, line heights on a 4px grid); omitting the attribute keeps it fluid.
- Per-step companions (fluid scale): `--line-height-step-*` (1.5 for neg3–0, 1.375 for 1–2, 1.2 for 3–6) and `--letter-spacing-step-*` (0 up to step 1, then tightening to `-0.03em` at step 6). Always apply all three tokens of a step together — that's what `Typography` does.
- Font sizes: `--font-size-xs|sm|base|lg|xl|2xl|3xl|4xl|5xl`. These are **not** static values: each alias points at one typeset *step* (`xs` → `neg2`, `sm` → `neg1`, `base` → `0`, `lg` → `1` … `5xl` → `6`), the same in every density, and the step's value follows the typeset (viewport-fluid unless pinned). Density never changes text size. The old numeric primitives (`--font-size-12` … `--font-size-60`) were removed. Each alias has a `--line-height-*` and `--letter-spacing-*` companion on the same step (`--line-height-sm`, `--letter-spacing-sm`); apply the three together.
- Spacing: `--spacing-xxs|xs|sm|md|lg|xl|2xl|3xl|4xl` (density-driven)
- Sizes (component heights / icon dimensions): `--size-xxs|xs|sm|md|lg|xl|2xl|3xl|4xl` (density-driven)
- Radius: `--curves-control` for controls (always a capsule; `--curves-control-multiline` for a textarea or other control taller than one line), `--curves-container` for cards, tables, dialogs and panels (curves-axis-driven, and stepped by density), and `--curves-xxs|xs|sm|md|lg|xl` for small inner parts such as a checkbox corner or a menu item (curves-axis-driven)

### Focus color (the system-wide focus indicator)
`var(--interactive-border-focus)` is the standard focus color: the theme's second accent (`--interactive-accent`, falling back to `--action-primary-bg`), adjusted per mode in `styles.css` so it clears 3:1 on the card and the ground. Controls draw it as an **outline**, applied in a `":focus-visible"` block:

```tsx
":focus-visible": {
  outlineColor: "var(--interactive-border-focus)",
  outlineOffset: "1px",
  outlineStyle: "solid",
  outlineWidth: "1px",
},
```

Fields are the exception in shape, not colour: a focused field takes the accent on its border with a soft ring (`--interactive-border-focus`, `--elevation-focus`).

Only deviate when there's a real semantic reason: validation states ring in their tone's foreground, and a control on a coloured surface (Banner's dismiss button) rings in `currentColor`. Never use `--interactive-border` for focus; it's a pale border token.

---

## Conventions for adding / modifying components

These are the patterns the codebase already follows. Match them when extending Eluan:

1. **Use semantic tokens, never hex or legacy shadcn aliases.** No `bg-primary`, `text-foreground`, hardcoded `#hex`/`rgb()`, or raw pixel values in shipped components. Always reference tokens as `var(--…)` strings inside StyleX: `backgroundColor: "var(--container-bg)"`, `color: "var(--container-fg-alt)"`, `height: "var(--size-lg)"`, `borderRadius: "var(--curves-control)"`.

2. **Model variants as `stylex.create` entries plus a lookup map.** Each variant/size is a named rule in the `stylex.create({...})` object; a `satisfies Record<Union, stylex.StyleXStyles>` map resolves the active key. See `button.tsx`, `badge.tsx`, `banner.tsx`.

3. **Composition over duplication.** When adding a specialized input (`EmailInput`, `NumberInput`, `PasswordInput`), build it on top of the base `Input` using its `icon`, `trailing`, and `validationTone` props. Don't reimplement the input chrome. `Input` auto-resolves a leading icon from `type="search|email|password|tel|url"`; pass `icon={null}`/`icon={undefined}` to suppress.

4. **Radix `asChild` for Slot patterns.** Forward `asChild` through to the underlying primitive so consumers can render their own element.

5. **`forwardRef` + `displayName` on every public component**, and **export the `*Props` type(s)** and any variant unions. Props omit `className`/`style`.

6. **Density & shape come from tokens, not literals.** Spacing/sizing use `--spacing-*` / `--size-*` (they adjust for compact/standard/wide). A control's corner is `--curves-control` (always a capsule); a card's, dialog's or panel's is `--curves-container` (the curves axis lets users pick `sharp` → `slight` → `sweeping` globally); `--curves-xxs` … `--curves-xl` are for small inner parts. Don't bake in fixed px.

   **The look comes from tokens too.** A flat surface reads `--container-bg` / `--container-border` and carries no shadow; a raised control reads `--interactive-bg-raised` / `--elevation-control`; a field reads `--interactive-bg-field` / `--interactive-border-field` / `--elevation-field`; a track reads `--interactive-bg-well` / `--elevation-well`. Don't hand-write a `box-shadow`, gradient or inset to imitate one.

7. **Gate animation on reduced motion** using the media-query object syntax shown above; use `stylex.keyframes` for frames.

8. **Keep theme/mode/spacing/curves logic out of components.** Components only consume tokens. The Provider owns all attribute toggling.

9. **Inline brand SVGs with `fill="currentColor"`** for the main shape and `fillRule="evenodd"` so compound paths render internal cutouts as transparent — this is how `CreditCardInput`'s logos inherit the surrounding text color.

10. **Prefer well-behaved dependencies.** When a third-party library is needed (e.g. phone dial codes), pick one without politically contentious data or ESM/`require` interop hazards. `countries-list` (Annexare) is the package used for phone codes — Taiwan is "Taiwan", not a longer politicized name.

---

## Theming "do this not that"

| Do (StyleX + tokens) | Don't |
|---|---|
| `backgroundColor: "var(--container-bg)"` | hardcode `"#fff"` or reach for a `background` alias |
| `color: "var(--container-fg-alt)"` | hardcode a gray, or invent a `muted` alias |
| `borderRadius: "var(--curves-container)"` on a card or panel, `"var(--curves-control)"` on a control | hardcode `"8px"` (breaks the curves axis and the capsule shape) |
| `height: "var(--size-lg)"` | hardcode `"40px"` (breaks density) |
| `fontSize: "var(--font-size-sm)"`, or a typeset step via `Typography` | hardcode `"14px"` (breaks the typeset axis and fluid sizing) |
| Use `<EluanProvider>` + `useEluanTheme()` | Manually manage the `data-*` attributes |
| `createTheme({ extends, tokens })` | Hand-write a full token CSS block |
| `customThemes` prop on Provider | Inject a `<style>` tag yourself |
| Restyle via a custom theme or by wrapping in an element that sets `style={{ "--token": "value" }}` | Try to pass `className`/`style` to a component (they're stripped) |
| One-off region: wrap it in a `<div style={{ "--token": "value" }}>` so tokens cascade | Add a whole new theme for a single page |

---

## Build / test / lint (for contributors)

The monorepo uses pnpm workspaces. The published package is `@eluan/core`; the others are buildable but not all are on npm.

```bash
pnpm -r build                     # build every package
pnpm --filter @eluan/core test    # vitest + @testing-library/react on happy-dom
pnpm --filter @eluan/core lint    # eslint v9, flat config at repo root
```

**Why happy-dom not jsdom**: `jsdom@28` ships `html-encoding-sniffer@6`, which requires the ESM-only `@exodus/bytes` via `require()` — fails under Node 20.x's strict ESM. happy-dom is a drop-in replacement (configured in `packages/core/vitest.config.ts`, `setupFiles: ["./src/test/setup.ts"]`).

**ESLint**: root flat config at `eslint.config.js`. Stories, tests, and `.storybook/` are excluded. The `core` lint script is `eslint src --report-unused-disable-directives`.

### Common test patterns

There is one test suite per component (74 suites under `packages/core/src/components/__tests__/`). Tests use `vitest` + `@testing-library/react` and assert on stable semantics, not styling:

- **Don't assert on the generated StyleX class names** — they're hashed and change on refactor. Assert on text content, `role`, `data-state`, or attributes. (Because components strip `className`, several suites also assert an override class is *not* present.)
- For Radix open/close: `expect(trigger).toHaveAttribute("data-state", "open")`. `toBeVisible()` doesn't reliably reflect Radix's animated transitions under happy-dom.
- For toggle items in `ToggleGroup`: query by visible text (`getByText("A")`), not role — Radix maps to `radio` for `type="single"` and plain `button` for `type="multiple"`.
- For the `Separator` role, pass `decorative={false}` — the default `true` strips the role.
- For the `Slider`: it's `data-disabled`, not the native `disabled` attribute (the thumb is a span).

### Common build pitfalls

- `Calendar` uses `react-day-picker` v9, whose `props.selected` is a discriminated union keyed on `mode`. Read it via `(props as { selected?: … }).selected` — TS won't narrow without help.
- Adding a new component? Export it from `packages/core/src/index.ts` (alphabetical inside the components block) and give it a `.tsx`, a `.stories.tsx`, and a `__tests__/*.test.tsx`.

---

## Anti-patterns to flag if a user proposes them

- **Re-introducing removed themes** (`lime`, `bold`, `beige`, `funky`) or removed components (`AlertDialog`, `Timeline`, `Resizable`) — they were intentionally removed.
- **Hardcoding hex/rgb colors or raw px in components** — should be tokens.
- **Accepting/forwarding `className` or `style`** on a component — the system is styling-closed; restyle via tokens/themes.
- **Adding a new token without defining it in the `eluan` theme block** — custom themes inherit from `eluan`, so a token missing there is unresolved everywhere.
- **Bypassing `EluanProvider`** by setting `data-*` attributes manually inside React effects — works but loses persistence + font lazy-loading + system-mode sync.
- **Importing `@radix-ui/*` primitives directly in app code** when a wrapped Eluan component exists, or importing from `@eluan/tokens` directly when `@eluan/core` re-exports the same thing.
- **Redeclaring all ~150 tokens in a custom theme** — `extends` defaults to `"eluan"`, so override only what changes; use `@eluan/theme-generator` for a full brand palette.
- **Custom theme names that collide with the built-in** (`eluan`) — the Provider throws at mount.
- **Adding a style axis or a second look**: there is one look, it lives in `styles.css`, and there is nothing to choose.
- **Changing the look from a theme**: a theme sets colour and fonts; it doesn't override the tokens styles.css derives (`--backgrounds-page`, `--interactive-bg-raised`, `--interactive-bg-well`, `--interactive-bg-field`, the `--action-secondary-*` and `--action-tertiary-*` tints), `--curves-*` or `--elevation-*`.
- **Using the accent for a selected row, current nav item or pressed toggle**: those are quiet (`--interactive-bg-selected`, `--interactive-bg-current`); the accent is for the primary action, switches, checks, radios, sliders, progress, the chosen calendar day and the focus ring.
- **A shadow on a card or table "for depth", or a square corner on a control**: flat surfaces carry a hairline and no shadow; controls are capsules whatever `data-curves` says.
- **Making density change text size**: `data-spacing` moves `--spacing-*` and `--size-*` only; type belongs to the typeset axis.
- **Giving dim a ramp or palette of its own**: light, dim and dark are all built from the theme's one grey ramp.

---

## Quick API reference

```tsx
// Provider
<EluanProvider
  defaultTheme?:     "eluan" | string                     // default "eluan"
  defaultMode?:      "light" | "dim" | "dark"             // default OS preference (light/dark)
  defaultSpacing?:   "compact" | "standard" | "wide"      // default "standard"
  defaultCurves?:    "sharp" | "slight" | "sweeping"      // default "sweeping"
  defaultTypeset?:   "auto" | "small" | "medium" | "large" | "app" // default "auto" (no attribute → fluid)
  customThemes?:     CustomTheme[]                        // from createTheme()
  persist?:          boolean                              // default true
  followSystemMode?: boolean                              // default true
  target?:           "html" | "body" | HTMLElement | null // default "html"
  portalContainer?:  HTMLElement | null | RefObject<HTMLElement | null> // overlays portal here, so a scoped theme reaches them
/>

// Hook
const {
  theme, mode, spacing, curves, typeset,
  setTheme, setMode, setSpacing, setCurves, setTypeset,
} = useEluanTheme()
// setTypeset("large") pins + persists to "eluan:typeset";
// setTypeset("auto") removes data-typeset and clears the key.

// Custom theme factory
createTheme({
  name:     "acme",                         // starts with a letter; letters, digits, hyphens
  extends?: "eluan",                        // the only built-in; default "eluan"
  tokens:   { "--container-bg": "…", … },   // partial map of token overrides
  modes?:   { dark?: { … }, dim?: { … } },    // per-mode overrides on top of tokens
}): CustomTheme   // → { name, extends, css }

// Font preloader (rarely needed — Provider calls this automatically)
loadThemeFonts(theme: Theme): Promise<void>
```
