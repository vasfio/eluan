---
name: elevation
---

# Elevation

## Overview

Depth in Eluan comes from one light, above the page. What is in the page flow barely uses it: cards and tables are flat, with a hairline and no shadow. Depth belongs to two things.

**Controls.** A raised control (a button, a select trigger, the selected segment) carries a hairline ring and one light drop, 0 1px 2px. A control that draws its own edge (a filled or bordered button) drops the ring and takes a light on its top edge instead (`--elevation-control-solid`); buttons pair either with a top-to-bottom sheen for a material look. A recessed one (an input, the track of a switch or slider) carries an inset shadow instead. Components draw all of this; see [look.md](./look.md).

**What floats.** Four levels, each a hairline ring for the edge, a tight shadow under the surface, and wider, softer shadows as it lifts:

| Level | What uses it |
| --- | --- |
| 1 to 2 | A panel a hairline off the page; the tooltip |
| 3 | Menus, popovers and toasts |
| 4 | Dialogs, sheets and anything over a scrim |

**Raised cards.** A card raised with `elevation="sm"`, `"md"` or `"lg"` takes its own three steps, `--elevation-card-sm/md/lg`. Levels 1 and 2 read as almost flat on a card, so the card steps cast their contact shadow in the controls' firmer shade and each one lifts visibly while staying soft. A clickable card rises to the `lg` step on hover and settles to `md` while pressed.

The shadows are cast in the theme's own darkest neutral (`--elevation-shade`), so a generated theme's tint carries into them. Dark mode swaps the ring for a hairline in the foreground colour, because a shadow barely reads on a dark page, and gives recessed tracks a ring so an empty one stays visible. It keeps that hairline, the light on the top edge and the shadows faint, so a floating surface reads as a thin sheet of paper, not a thick slab.

## Rules

1. Never write a `box-shadow` value in app code. If an element you own must float, give it `--elevation-3` or `--elevation-4` and `--container-bg` behind.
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
| `--elevation-1` | ring, contact shadow, one soft shadow | A panel that lifts off the page by a hairline |
| `--elevation-2` | ring, contact shadow, two soft shadows | The tooltip; a surface a step above a panel |
| `--elevation-3` | ring and three shadows, the widest 40px | Menus, popovers and toasts |
| `--elevation-4` | ring and three shadows, the widest 72px | Dialogs, sheets and anything over a scrim |
| `--elevation-card-sm` | ring, a firm contact shadow and one soft shadow | A card raised with `elevation="sm"` |
| `--elevation-card-md` | ring, a firm contact shadow and two soft shadows, the widest 28px | A card raised with `elevation="md"`; a clickable card while pressed |
| `--elevation-card-lg` | ring, a firm contact shadow and two soft shadows, the widest 56px | A card raised with `elevation="lg"`; a clickable card on hover |
| `--elevation-control` | ring and one light drop, 0 1px 2px | A raised control: buttons, select triggers, the selected segment |
| `--elevation-control-solid` | light on the top edge and one light drop, 0 1px 2px; no ring | A filled control: the destructive button |
| `--elevation-thumb` | ring, a tight contact shadow and drop | The knob of a switch |
| `--elevation-well` | inset contact shadow; an inset ring in dark | A sunken track: segmented control, slider, switch |
| `--elevation-field` | a light inset contact shadow | A sunken field you type into |
| `--elevation-control-sheen` | a gradient from white 6% at the top to black 4% at the bottom | The top-to-bottom sheen on a raised button (not the flat tertiary tint) |
| `--elevation-control-solid-sheen` | a gradient from white 14% at the top to black 8% at the bottom | The sheen on a filled button: primary and destructive |
| `--elevation-focus` | a 3px halo of `--interactive-border-focus` at 22% | The soft ring around a focused field |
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
| a floating element you own | `box-shadow: var(--elevation-3)` on it, and `--container-bg` behind |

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
