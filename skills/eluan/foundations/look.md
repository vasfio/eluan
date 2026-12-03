---
name: look
---

# The look

## Overview

Eluan has one look. There is no style to choose and nothing to configure: the tokens are the look, and every component reads them. A theme changes the colours (the grey ramp and the accent); the look stays the same.

Everything on a screen is one of six things, and you can tell which by how it sits on the page:

| Role | What it is | How it looks |
| --- | --- | --- |
| Ground | The page itself. Navigation sits straight on it, with no border | Paper: a tinted off-white, near-black in dark (`--shell-ground`) |
| Flat | Things you read: cards, tables, chips, the sidebar and its items | The surface fill and a hairline border. No shadow |
| Raised | Things you press: buttons, select triggers, the selected segment, thumbs | The surface colour with a soft shadow, as a capsule |
| Lit | The primary action, and only that | Raised, in the accent, with a light on its top edge and a glow of its own colour |
| Recessed | Things you fill or slide: inputs, and the tracks of segmented controls, switches and sliders | Cut into the page: an inset shadow |
| Floating | Things over the page: menus, popovers, toasts, dialogs | The surface fill, a hairline and an elevation level (see [elevation.md](./elevation.md)) |

Shape follows the same split. Controls are capsules in every corner style (`--control-radius`); surfaces take `--surface-radius`, which the corner style and the density set. See [radius.md](./radius.md).

The accent is spent in few places: the primary action, switches, checks, radios, sliders, progress, the chosen day in a calendar and the focus ring. A chosen row, tree node, page or pressed toggle is quiet instead (`--item-selected-bg`).

## Rules

1. Don't restyle a component to change its role. A Button is raised, an Input is recessed, a Card is flat. If you want a different role, use a different component.
2. One primary Button per view or region. It is the only lit thing on the screen; two of them cancel each other.
3. Put content on the ground or in a Card. Don't wrap the whole content area in one big card, and don't nest more than two cards.
4. Leave Card flat. Raise one (`elevation="sm"` or `"md"`) only to make a single card stand out among others, never every card.
5. Divide with the hairline: `--surface-border` around a surface, or the Separator component. Never a shadow to separate things in the page flow. Navigation takes no line at all: the sidebar and the top bar sit on the ground, and the cards beside them mark where content starts.
6. Never use the accent for a selected row, a current navigation item or a pressed toggle. Components already use `--item-selected-bg` and `--nav-active-bg`.
7. Never write a `box-shadow`, a gradient or an inset by hand to imitate a raised, lit or recessed control. Use the component.
8. When you build an element of your own, give it one role and read that role's tokens: a surface reads `--surface-bg` and `--surface-border`; a field reads `--control-field-bg`, `--control-field-border` and `--control-field-shadow`.
9. Never set the look's tokens yourself, and never set them per component. They follow the theme and the mode.

## Tokens

<!-- tokens:start -->
| Token | Value (default theme) | Use for |
| --- | --- | --- |
| `--shell-ground` | `--backgrounds-secondary` | The page behind everything: paper |
| `--surface-bg` | `--container-bg` | Flat surfaces: cards, tables, panels |
| `--surface-border` | `--container-border` | The hairline around a flat surface |
| `--surface-shadow` | none | None: flat surfaces carry no shadow |
| `--nav-active-bg` | `--surface-border` | The current navigation item |
| `--item-selected-bg` | between `--backgrounds-tertiary` and `--backgrounds-quaternary` | A chosen row, tree node, page or pressed toggle |
| `--item-selected-fg` | `--foregrounds-primary` | Text on a chosen row or item |
| `--control-bg` | `--backgrounds-primary` / dark `--backgrounds-tertiary` | Raised controls: buttons, select triggers, the selected segment |
| `--control-bg-hover` | `--backgrounds-secondary` / dark `--backgrounds-quaternary` | A raised control on hover |
| `--control-shadow` | `--elevation-control` | The soft shadow under a raised control |
| `--control-thumb-bg` | `--color-neutral-0` / dark `--foregrounds-primary` | Switch and slider thumbs |
| `--control-thumb-shadow` | `--elevation-thumb` | The shadow under a thumb |
| `--control-solid-sheen` | a faint light from the top edge down | The primary button only |
| `--control-solid-shadow` | top-edge light, a dark lip and a glow, all in the accent | The primary button only |
| `--control-well-bg` | `--backgrounds-tertiary` / dark: the ground, darkened | Recessed tracks: segmented control, switch, slider |
| `--control-well-fg` | `--foregrounds-secondary` / dim and dark `--interactive-fg-alt` | Labels in a track that are not selected: tabs, segments |
| `--control-well-shadow` | `--elevation-well` | The inset shadow of a track |
| `--control-field-bg` | `--backgrounds-primary` / dark: the ground, darkened | Recessed fields: inputs, textareas, search |
| `--control-field-border` | `--interactive-border-alt` | A field's border at rest |
| `--control-field-shadow` | `--elevation-field` | The inset shadow of a field |
| `--control-focus-border` | `--action-primary-bg` | A focused field's border: the accent |
| `--control-focus-ring` | a 3px ring of the accent at 18% | The soft ring around a focused field |
| `--focus-ring` | `--action-primary-bg` | Keyboard focus outline; components draw it, don't restyle it |
<!-- tokens:end -->

## Choosing a value

| If you need… | Use |
| --- | --- |
| the app's frame: navigation on the ground, content beside it | NavigationDrawerLayout |
| a group of related content | Card, left flat |
| figures or rows to compare | Table inside a Card, or directly on the ground |
| the main action of a view | Button (the default variant), once |
| any other action | Button `outline` or `secondary` (raised), `ghost` (flat until hovered) |
| a choice between a few views | SegmentedControl or Tabs: a recessed track with a raised selected segment |
| an on or off setting | Switch: a recessed track that takes the accent when on |
| a value to type | Input, Textarea, Select and the other fields: recessed |
| a row that is selected | the component's own selected state, which is quiet |
| a surface of your own | `--surface-bg`, `--surface-border` and `--surface-radius` |
| a field of your own | `--control-field-bg`, `--control-field-border`, `--control-field-shadow` and `--control-radius` |

## Dos and don'ts

**Do:** one lit action, the rest raised or flat.

```tsx
<Row gap="sm" justify="end">
  <Button variant="ghost">Cancel</Button>
  <Button variant="outline">Save draft</Button>
  <Button>Publish</Button>
</Row>
```

**Don't:** light every action.

```tsx
<Row gap="sm" justify="end">
  <Button>Cancel</Button>
  <Button>Save draft</Button>
  <Button>Publish</Button>
</Row>
```

**Do:** build your own surface from the surface tokens.

```tsx
<div
  style={{
    backgroundColor: "var(--surface-bg)",
    border: "1px solid var(--surface-border)",
    borderRadius: "var(--surface-radius)",
    padding: "var(--spacing-xl)",
  }}
>
  <Typography size="sm">Nothing scheduled this week.</Typography>
</div>
```

**Don't:** give a flat surface a shadow, or a control a square corner.

```tsx
<div style={{ boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)", borderRadius: 8 }}>
  <Typography size="sm">Nothing scheduled this week.</Typography>
</div>
```

## Common agent mistakes

- Putting the whole content area in one big rounded card instead of on the ground.
- Several primary Buttons in one view.
- Shadows on cards "for depth". Depth here belongs to controls and to what floats.
- Colouring a selected row or the current navigation item with the accent.
- Rebuilding an input as a white box with a border; a field is recessed and a capsule.
