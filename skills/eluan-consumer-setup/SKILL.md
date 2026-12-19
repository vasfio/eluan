---
name: eluan-consumer-setup
description: Set up or debug consumer applications that use @eluan/core, @eluan/tokens, or EluanProvider. Use when wiring Eluan into React, Vite, Next.js, or Storybook apps; adding global CSS imports; configuring SSR-safe theme attributes; using useEluanTheme; creating custom themes; or fixing flash-of-wrong-theme, missing token styles, missing fonts, or invalid data-theme/data-mode/data-spacing/data-curves setup.
---

# Eluan Consumer Setup

## Install

Consumer apps can use any npm-compatible package manager:

```bash
npm install @eluan/core @eluan/tokens
yarn add @eluan/core @eluan/tokens
pnpm add @eluan/core @eluan/tokens
bun add @eluan/core @eluan/tokens
```

`Header`, `HeaderNavigation`, and `Footer` are `@eluan/core` components — no separate package to install.

Do not imply that consumer apps must use pnpm. The Eluan monorepo uses pnpm internally, but published packages should install through npm, yarn, pnpm, or bun.

## Standard Setup

In the app entry:

```tsx
import "@eluan/core/styles.css"

import { EluanProvider } from "@eluan/core"

export function App() {
  return (
    <EluanProvider
      defaultTheme="eluan"
      defaultMode="light"
      defaultSpacing="standard"
      defaultCurves="sweeping"
    >
      <Routes />
    </EluanProvider>
  )
}
```

`defaultTheme`, `defaultSpacing` and `defaultCurves` are shown with their default values, so they can be left out; without `defaultMode` the Provider follows the OS colour scheme.

`@eluan/core/styles.css` already includes the token CSS; don't import `@eluan/tokens/css` as well.

Import `Header`, `HeaderNavigation`, and `Footer` from `@eluan/core` — either the barrel (`@eluan/core`) or subpaths such as `@eluan/core/header`. Their styles are already covered by `@eluan/core/styles.css`.

## Agent Skill

Right after installing the packages, install the agent skill and commit what it writes:

```bash
npx @eluan/core skill install        # add --app for an app of dashboards, tables and settings
```

It copies the skill from `node_modules/@eluan/core` to `.claude/skills/eluan` and adds a block to `CLAUDE.md` (and `AGENTS.md` when present) telling agents to read the skill before any interface work. Without this step agents never see the skill: it isn't read from `node_modules`. Re-run it after every `@eluan/core` upgrade, and use `npx @eluan/core skill status` in CI to catch a stale copy. `npx @eluan/core check src` checks app code against the skill's mechanical rules.

## Valid Values

- `defaultTheme`: `eluan` (the only built-in, and the default) or a custom theme name
- `defaultMode`: `light`, `dim`, `dark`
- `defaultSpacing`: `compact`, `standard` (default), `wide`. Changes spacing and control sizes only, never text size
- `defaultCurves`: `sharp`, `slight`, `sweeping` (default). Sets the curves scale: `--curves-container` for cards, tables and dialogs, `--curves-xxs` … `--curves-xl` for small parts; `--curves-control` stays a capsule
- `defaultTypeset`: `auto` (default: no attribute, fluid type), `app` (whole-pixel scale for app screens), `small`, `medium`, `large` (pin one column of the fluid scale)

There is one look and no style to choose. A theme changes colour and fonts only.

Do not suggest removed themes: `industrial-retro`, `lime`, `bold`, `beige`, `funky`.

## Theme Hook

Use:

```tsx
import { useEluanTheme } from "@eluan/core"

const { theme, mode, spacing, curves, typeset, setTheme, setMode, setSpacing, setCurves, setTypeset } =
  useEluanTheme()
```

Do not manually manage the root attributes inside random React effects unless intentionally integrating with a non-React shell.

## SSR Preload

For SSR apps, set attributes before hydration to avoid flash-of-wrong-theme:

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

For Next.js, render the script with `next/script` and `strategy="beforeInteractive"`.

## Custom Themes

Use:

```tsx
import { createTheme, EluanProvider } from "@eluan/core"

const acme = createTheme({
  name: "acme",
  extends: "eluan", // optional — the only built-in, and the default
  tokens: {
    "--action-primary-bg": "#4f46e5",
    "--action-primary-bg-hover": "#4338ca",
  },
})

<EluanProvider customThemes={[acme]} defaultTheme="acme" />
```

`extends` defaults to `"eluan"`; only set it explicitly for clarity. Overriding every token by hand is almost never the right call — reach for `@eluan/theme-generator` when you want a full brand palette. `generateTheme(…).customTheme` goes straight into `customThemes` and covers light, dim and dark; `createThemeOptions` (`{ tokens, modes: { dim, dark } }`) spreads into `createTheme()`. A generated theme states only the grey ramp (`--color-neutral-0` to `--color-neutral-950`), the primary action and the status and chart colours; the base theme builds every other grey token from the ramp, so don't add them back by hand.

A custom theme changes colour and fonts, never the look. Don't override the tokens styles.css derives (`--backgrounds-page`, `--interactive-bg-raised`, `--interactive-bg-well`, `--interactive-bg-field`, the `--action-secondary-*` and `--action-tertiary-*` tints), `--curves-*` or `--elevation-*` in a theme.

## Scoped Themes and Overlays

When the theme attributes are scoped to a subtree (`EluanProvider target={el}`, or hand-written `data-*` on a wrapper), portalled overlays — DropdownMenu, Popover, Select, ContextMenu, Dialog, Sheet, Menubar, Tooltip, HoverCard — still mount into `document.body` and therefore render with the page-level theme, not the scope.

Give the overlays a portal target inside the scope:

```tsx
const [scope, setScope] = useState<HTMLElement | null>(null)

<div ref={setScope}>
  {scope && (
    <EluanProvider target={scope} portalContainer={scope} defaultMode="dark">
      <App />
    </EluanProvider>
  )}
</div>
```

Without `EluanProvider`, wrap the region in `PortalContainerProvider` (exported from `@eluan/core`) with the same element; `usePortalContainer()` reads it. A single overlay can override with an explicit `container` prop on its Content.

Caveat: Radix positions popovers with `position: fixed`, so any container in normal flow works — but a `transform`, `filter`, `perspective`, `backdrop-filter`, or `contain` on the container or an ancestor becomes the containing block and offsets (or clips) the overlay.

## Troubleshooting

- Missing styles: confirm CSS imports are in the app root and package CSS is bundled.
- White-on-white UI: confirm `data-theme`, `data-mode`, and token CSS are present.
- Fonts not changing: confirm `EluanProvider` is mounted and not blocked from accessing `document`.
- Invalid theme: check the `themes` export and the custom theme name. `eluan` is the only built-in; every other name must be registered via `customThemes`.
- Overlay ignores a scoped theme (dropdown renders light inside a dark region): the portal escapes the scope — pass `portalContainer` to `EluanProvider` or wrap in `PortalContainerProvider`.
- Consuming tokens in your own app CSS: reference them as plain CSS custom properties, e.g. `color: var(--container-fg);` and `font-size: var(--font-size-sm);`. Tokens are available anywhere below the element carrying the `data-theme`/`data-mode` attributes.
