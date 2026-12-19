---
name: look
---

# The look

## Overview

Eluan has one look. There is no style to choose and nothing to configure: it comes from schema tokens (`--backgrounds-*`, `--container-*`, `--interactive-*`, `--action-*`, `--elevation-*`) that follow the theme and the mode, and every component reads them. A theme changes the colours (the grey ramp and the accent); the look stays the same.

Everything on a screen is one of six things, and you can tell which by how it sits on the page:

| Role | What it is | How it looks |
| --- | --- | --- |
| Ground | The page itself. Navigation sits straight on it, with no border | Paper: a tinted off-white, near-black in dark (`--backgrounds-page`) |
| Flat | Things you read: cards, tables, chips, the sidebar and its items | The surface fill and a hairline border. No shadow |
| Raised | Things you press: buttons, select triggers, the selected segment, thumbs | The surface colour with one light drop (0 1px 2px), as a capsule; a button adds a faint top-to-bottom sheen |
| Lit | Filled actions: the primary button, and the destructive one in red | A solid fill under a top-to-bottom sheen, a light on its top edge and the same light drop: a sheet of material, no glow |
| Recessed | Things you fill or slide: inputs, and the tracks of segmented controls, switches and sliders | Cut into the page: an inset shadow |
| Floating | Things over the page: menus, popovers, toasts, dialogs | The surface fill, a hairline and an elevation level (see [elevation.md](./elevation.md)) |

Shape comes from the curves scale. Controls are capsules in every corner style (`--curves-control`); cards, tables, dialogs and panels take `--curves-container`, which the corner style and the density set; small parts take `--curves-xxs` … `--curves-xl`. See [radius.md](./radius.md).

The accent is spent in few places: the primary action, the secondary and tertiary buttons (as a border, text and a soft tint), switches, checks, radios, progress and the chosen day in a calendar. A chosen row, tree node, page or pressed toggle is quiet instead (`--interactive-bg-selected`), and a slider fills its range with a raised neutral chip, like the selected segment of a segmented control.

Keyboard focus takes the theme's second accent, not the primary one, so focus never reads as a selected or pressed state. In `eluan` that is teal (`--interactive-accent`, Blue Chill 600). `--interactive-border-focus` derives from it per mode so it clears 3:1 on the card, the ground and a raised control: as picked in light, a little deeper in dim, lifted toward white in dark. A theme with no second accent falls back to its primary accent. Every component reads only `--interactive-border-focus` (the 1px outline, and a focused field's border) and `--elevation-focus` (the soft halo around a focused field).

## Rules

1. Don't restyle a component to change its role. A Button is raised, an Input is recessed, a Card is flat. If you want a different role, use a different component.
2. One primary Button per view or region. It is the only accent-filled thing on the screen; two of them cancel each other. A destructive Button is as prominent, so use it only for the action that destroys.
3. Put content on the ground or in a Card. Don't wrap the whole content area in one big card, and don't nest more than two cards.
4. Leave Card flat. Raise one (`elevation="sm"` or `"md"`) only to make a single card stand out among others, never every card.
5. Divide with the hairline: `--container-border` around a surface, or the Separator component. Never a shadow to separate things in the page flow. Navigation takes no line at all: the sidebar and the top bar sit on the ground, and the cards beside them mark where content starts.
6. Never use the accent for a selected row, a current navigation item or a pressed toggle. Components already use `--interactive-bg-selected` and `--interactive-bg-current`.
7. Never write a `box-shadow`, a gradient or an inset by hand to imitate a raised, lit or recessed control. Use the component.
8. When you build an element of your own, give it one role and read that role's tokens: a surface reads `--container-bg` and `--container-border`; a field reads `--interactive-bg-field`, `--interactive-border-field` and `--elevation-field`.
9. Never set the tokens below yourself, and never set them per component. They are derived from the theme and the mode (in `styles.css` and `modes.css`).

## Tokens

<!-- tokens:start -->
| Token | Value (default theme) | Use for |
| --- | --- | --- |
| `--backgrounds-page` | `--backgrounds-secondary` | The page behind everything: paper |
| `--interactive-bg-current` | `--container-border` | The current navigation item |
| `--interactive-bg-selected` | between `--backgrounds-tertiary` and `--backgrounds-quaternary` | A chosen row, tree node, page or pressed toggle |
| `--interactive-fg-selected` | `--foregrounds-primary` | Text on a chosen row or item |
| `--interactive-bg-raised` | `--backgrounds-primary` / dark `--backgrounds-tertiary` | Raised controls: buttons, select triggers, the selected segment |
| `--interactive-bg-raised-hover` | `--backgrounds-secondary` / dark `--backgrounds-quaternary` | A raised control on hover |
| `--elevation-control` | ring and one light drop, 0 1px 2px | The soft shadow under a raised control |
| `--elevation-control-sheen` | a gradient from white 6% at the top to black 4% at the bottom | The top-to-bottom sheen on a raised button (not the flat tertiary tint) |
| `--interactive-bg-thumb` | `--color-neutral-0` / dark `--foregrounds-primary` | Switch thumbs |
| `--elevation-thumb` | ring, a tight contact shadow and drop | The shadow under a thumb |
| `--elevation-control-solid-sheen` | a gradient from white 14% at the top to black 8% at the bottom | The sheen on a filled button: primary and destructive |
| `--elevation-control-solid` | top-edge light and one light 0 1px 2px drop; no ring | The shadow under a button that draws its own edge: filled or bordered |
| `--action-primary-border` | `--action-primary-bg` mixed 18% toward black | The 1px edge of the primary button, under its sheen |
| `--destructive-solid-border` | `--destructive-solid-bg` mixed 18% toward black | The 1px edge of the destructive button, under its sheen |
| `--action-secondary-fg` | the accent mixed 45% toward `--foregrounds-primary` | Text on the secondary button |
| `--action-secondary-border` | `--action-secondary-fg`: the label and the border are one colour | The secondary button's border, the same colour as its label |
| `--action-secondary-bg` | `--interactive-bg-raised` / dark `transparent`: the surface it sits on | The secondary button at rest, and what its tints are laid over: the raised fill in light and dim; in dark, nothing, so it takes the surface it sits on |
| `--action-secondary-bg-hover` | the accent at 6% over `--action-secondary-bg` | The secondary button on hover |
| `--action-secondary-bg-active` | the accent at 10% over `--action-secondary-bg` | The secondary button while pressed |
| `--action-secondary-sheen` | `--elevation-control-sheen` / dark `none` | The secondary button's sheen: the raised sheen in light and dim, none in dark (flat) |
| `--action-secondary-shadow` | `--elevation-control-solid` / dark `none` | The secondary button's drop: the solid control's in light and dim, none in dark (flat) |
| `--action-tertiary-fg` | the accent mixed 45% toward `--foregrounds-primary` (starts out as `--action-secondary-fg`) | Text on the tertiary button |
| `--action-tertiary-bg-base` | `--interactive-bg-raised` / dark `transparent`: the surface it sits on | What the tertiary button's tints are laid over: the raised fill in light and dim; in dark, nothing, so they lie over the surface it sits on (no component reads it) |
| `--action-tertiary-bg` | the accent at 8% over `--action-tertiary-bg-base` | The tertiary button's fill |
| `--action-tertiary-bg-hover` | the accent at 12% over `--action-tertiary-bg-base` | The tertiary button on hover |
| `--action-tertiary-bg-active` | the accent at 16% over `--action-tertiary-bg-base` | The tertiary button while pressed |
| `--action-tertiary-border` | the accent at 24% | The tertiary button's 1px edge |
| `--action-tertiary-border-hover` | the accent at 40% | The tertiary button's edge on hover and press |
| `--interactive-bg-well` | `--backgrounds-tertiary` / dark: the ground, darkened | Recessed tracks: segmented control, switch, slider |
| `--interactive-fg-well` | `--foregrounds-secondary` / dim and dark `--interactive-fg-alt` | Labels in a track that are not selected: tabs, segments |
| `--elevation-well` | inset contact shadow; an inset ring in dark | The inset shadow of a track |
| `--interactive-bg-field` | `--backgrounds-primary` / dark: the ground, darkened | Recessed fields: inputs, textareas, search |
| `--interactive-border-field` | `--interactive-border-alt` | A field's border at rest |
| `--elevation-field` | a light inset contact shadow | The inset shadow of a field |
| `--interactive-border-focus` | `--interactive-accent` (else `--action-primary-bg`); dim mixes in black 15%, dark white 40% | Keyboard focus: every control's outline and a focused field's border; components draw it, don't restyle it |
| `--elevation-focus` | a 3px halo of `--interactive-border-focus` at 22% | The soft ring around a focused field |
<!-- tokens:end -->

## Choosing a value

| If you need… | Use |
| --- | --- |
| the app's frame: navigation on the ground, content beside it | NavigationDrawerLayout |
| a group of related content | Card, left flat |
| figures or rows to compare | Table inside a Card, or directly on the ground |
| the main action of a view | Button (the default variant), once |
| any other action | Button `secondary` (raised, accent border and text; flat in dark, on the surface it sits on), `tertiary` (a flat, soft accent tint with a faint accent border), `ghost` (flat until hovered) |
| a choice between a few views | SegmentedControl or Tabs: a recessed track with a raised selected segment |
| an on or off setting | Switch: a recessed track that takes the accent when on |
| a value to type | Input, Textarea, Select and the other fields: recessed |
| a row that is selected | the component's own selected state, which is quiet |
| a surface of your own | `--container-bg`, `--container-border` and `--curves-container` |
| a field of your own | `--interactive-bg-field`, `--interactive-border-field`, `--elevation-field` and `--curves-control` |

## Dos and don'ts

**Do:** one lit action, the rest raised or flat.

```tsx
<Row gap="sm" justify="end">
  <Button variant="ghost">Cancel</Button>
  <Button variant="secondary">Save draft</Button>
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

**Do:** build your own surface from the container tokens.

```tsx
<div
  style={{
    backgroundColor: "var(--container-bg)",
    border: "1px solid var(--container-border)",
    borderRadius: "var(--curves-container)",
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
