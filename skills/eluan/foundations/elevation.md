---
name: elevation
---

# Elevation

## Overview

Depth in Eluan comes from one light, above the page. What is in the page flow barely uses it: cards and tables are flat, with a hairline and no shadow. Depth belongs to two things.

**Controls.** A raised control (a button, a select trigger, the selected segment) carries a hairline ring, a contact shadow and a soft drop. A recessed one (an input, the track of a switch or slider) carries an inset shadow instead. The primary button adds a glow of the accent. Components draw all of this; see [look.md](./look.md).

**What floats.** Four levels, each a hairline ring for the edge, a tight shadow under the surface, and wider, softer shadows as it lifts:

| Level | What uses it |
| --- | --- |
| 1 to 2 | A card you raise on purpose with `elevation="sm"` or `"md"`; a clickable card on hover |
| 3 | Menus, popovers and toasts |
| 4 | Dialogs, sheets and anything over a scrim |

The shadows are cast in the theme's own darkest neutral (`--elevation-shade`), so a generated theme's tint carries into them. Dark mode swaps the ring for a hairline in the foreground colour, because a shadow barely reads on a dark page, and gives recessed tracks a ring so an empty one stays visible.

## Rules

1. Never write a `box-shadow` value in app code. If an element you own must float, give it `--elevation-3` or `--elevation-4` and `--surface-bg` behind.
2. Leave Card on its default elevation: flat. Pin `elevation="sm"` or `"md"` only to make one card stand out among others.
3. Use `elevation="none"` for a card that should read as an outline, not a surface: a dashed drop zone, a placeholder.
4. Don't nest more than two cards, and don't use shadows to separate things in the page flow. Use the hairline.
5. Never stack z-index values to layer things yourself. Overlay components portal and layer correctly; for scoped themes pass `portalContainer` (see [theming.md](./theming.md)).
6. Never set `--elevation-shade` or the shadow colours yourself. They follow the theme.
7. Don't put the control shadows (`--elevation-control`, `-thumb`, `-well`, `-field`) on your own elements to imitate a control. Use the component.

## Tokens

<!-- tokens:start -->
| Token | Value (default theme) | Use for |
| --- | --- | --- |
| `--elevation-1` | ring, contact shadow, one soft shadow | A card you raise on purpose with `elevation="sm"` |
| `--elevation-2` | ring, contact shadow, two soft shadows | A card raised further, or a clickable card on hover |
| `--elevation-3` | ring and three shadows, the widest 40px | Menus, popovers and toasts |
| `--elevation-4` | ring and three shadows, the widest 72px | Dialogs, sheets and anything over a scrim |
| `--elevation-control` | ring, contact shadow, a soft drop | A raised control: buttons, select triggers, the selected segment |
| `--elevation-control-solid` | light on the top edge, contact shadow, a soft drop | A filled control: the destructive button |
| `--elevation-thumb` | ring, a tight contact shadow and drop | The knob of a switch or slider |
| `--elevation-well` | inset contact shadow; an inset ring in dark | A sunken track: segmented control, slider, switch |
| `--elevation-field` | a light inset contact shadow | A sunken field you type into |
| `--elevation-shade` | `--foregrounds-primary` / dark: `--color-neutral-950`, darkened | The colour every shadow is cast in; follows the theme's neutral ramp |
<!-- tokens:end -->

## Choosing a value

| If you need… | Use |
| --- | --- |
| a grouped surface on a screen | Card, default elevation (flat) |
| the frame of an app | NavigationDrawerLayout, which draws the ground; navigation takes no line |
| one card to stand out in a row | Card with `elevation="md"` |
| an outlined, empty region | Card with `elevation="none"` |
| a clickable card | Card with `clickable` (lifts on hover) |
| content floating over the page | Popover, HoverCard, DropdownMenu or Tooltip |
| a blocking layer | Dialog; a side layer: Sheet |
| a floating element you own | `box-shadow: var(--elevation-3)` on it, and `--surface-bg` behind |

## Dos and don'ts

**Do:** leave cards flat.

```tsx
<Card>
  <CardHeader>
    <CardDescription>Quarterly revenue</CardDescription>
    <CardTitle>$48,210</CardTitle>
  </CardHeader>
</Card>
```

**Don't:** raise every card, or add your own shadow.

```tsx
<Card elevation="md">…</Card>
<div style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>Quarterly revenue</div>
```

## Common agent mistakes

- Passing `elevation="sm"` or `"md"` to every Card "for depth". Cards are flat here.
- Drawing a border and a shadow on an element you own. The elevation tokens include the edge; drop the border.
