---
"@eluan/tokens": minor
"@eluan/core": minor
---

One look, a new default theme, an app type scale and density that leaves text
alone. These change how existing screens look; the breaking parts are marked.

**The look**

Every component now takes one of six roles from tokens, instead of deciding
for itself what is raised and what lies flat.

- Ground: the page is paper (`--shell-ground`). Navigation sits straight on
  it with no border: `NavigationDrawer`, its header and footer, the
  `NavigationDrawerLayout` bar and `Header` no longer draw one.
- Flat: cards, tables, chips, the sidebar and its items. A surface fill and a
  hairline border, no shadow (`--surface-bg`, `--surface-border`).
- Raised: buttons, select triggers, the selected segment, thumbs. The surface
  colour with a soft shadow (`--control-bg`, `--control-shadow`).
- Lit: the primary button. A light on its top edge and a glow of the accent
  underneath (`--control-solid-sheen`, `--control-solid-shadow`).
- Recessed: inputs (`--control-field-*`) and the tracks of segmented
  controls, tabs, switches, sliders and progress bars (`--control-well-*`).
- Floating: menus, popovers, dialogs, sheets, tooltips and toasts read the
  elevation tokens instead of hard-coded shadows.
- A focused field takes the accent on its border with a soft ring of it
  (`--control-focus-border`, `--control-focus-ring`). `--focus-ring` is the
  accent.

**Shape**

- `--control-radius`: every control is a capsule. `data-curves` no longer
  changes controls.
- `--surface-radius`: what `data-curves` now governs. 6, 12 or 20px for
  sharp, slight and sweeping, a step smaller in compact and a step larger in
  wide. Cards, fieldsets, dialogs, dropzones and code blocks use it.
- `--control-radius-multiline` for textareas and other controls taller than
  one line.
- The small `--curves-*` scale is finer. `sharp` is 2, 4, 6 and 8px (was 0);
  `slight` is 4, 6, 10 and 14px (was 4, 8, 12, 16).
- `EluanProvider`'s default curves are `sweeping` (was `slight`).

**Type**

- `data-typeset="app"` (`<EluanProvider defaultTypeset="app">`) pins a
  whole-pixel scale for app screens: 11, 12, 13, 14, 16, 20, 24, 28, 32 and
  40px, with line heights on a 4px grid and tracking per size. The fluid
  scale is unchanged and stays the default. `appTypeset` exports the values.
- `--font-weight-heading` (500) is the default weight of `title`, `heading`,
  `subheading` and `display` text.
- Inter loads with its optical-size axis, about 25 kB more for Latin. Text is
  drawn with greyscale smoothing.

**Density (breaking)**

- `data-spacing` no longer changes text. `--font-size-*`, `--line-height-*`
  and `--letter-spacing-*` are the same in compact, standard and wide; they
  follow the typeset only. Compact apps get text one step larger than before
  and wide apps one step smaller. To change text size, pin a typeset.
- Compact is tighter and wide is calmer. Control height is 28 / 36 / 44px
  (was 32 / 36 / 48), small controls 22 / 28 / 36px. Standard is unchanged.
- Wide's two largest spacing steps are 40 and 80px (were 80 and 160).
- `--density-step` (-1, 0, 1) is new, for values that follow density.

**Elevation**

- `--elevation-1` to `--elevation-4` for floating surfaces, plus
  `--elevation-control`, `--elevation-control-solid`, `--elevation-thumb`,
  `--elevation-field` and `--elevation-well` for controls. Shadows are cast
  in the theme's darkest neutral (`--elevation-shade`), so a custom theme
  tints them. Dark mode uses a foreground hairline and a light on the top
  edge.

**Colour and the default theme (breaking)**

- The built-in theme is `eluan`: concrete greys with blaze orange `#FF5100`
  as the accent. It replaces `minimal`; `data-theme="minimal"` and
  `@eluan/tokens/fonts/minimal` are gone. Use `data-theme="eluan"` and
  `@eluan/tokens/fonts/eluan`. `createTheme` extends `eluan` by default.
- A theme supplies greys by setting `--color-neutral-0` to
  `--color-neutral-950`; every mode builds its surfaces, text and borders
  from that ramp.
- Modes are remapped onto the neutral ramp. Light: cards are white
  (`--backgrounds-primary`), the ground is paper (`--backgrounds-secondary`,
  step 50), text is ink (step 800). Dark: the ground is step 950, cards 900,
  raised controls 800. Dim is a soft light mode built from the same ramp; it
  no longer has a ramp of its own.
- `--borders-primary` (the hairline) and `--borders-secondary` (a field or
  control border) are new mode tokens. Container, interactive and action
  borders read them.
- The primary action is the accent as picked with white text, about 3.3:1.
  A theme with a light accent should set a dark `--action-primary-fg`.
- Switches, checks, radios, sliders, progress and the chosen calendar day
  take the accent (`--interactive-bg-selected` is the primary action colour).
- A chosen row, tree node, page or pressed toggle is quiet:
  `--item-selected-bg` and `--item-selected-fg`.
- `--container-bg-alt` is the hairline's shade used as a fill, so skeletons,
  avatars, neutral badges and table feet read on a card and on the ground.
- Muted and caption text in light mode (`--foregrounds-tertiary`,
  `--foregrounds-quaternary`) sit between two ramp steps, so muted text
  clears 4.5:1 on a card and on paper with any tinted grey a theme supplies.
- `--control-well-fg`: the label colour of unselected tabs and segments. In
  light it is a step stronger than muted text, so the labels clear 4.5:1 on
  the track.
- Status text keeps its colour in dark. The palette `-foreground` aliases
  (behind `--destructive-fg`, `--positive-fg`, `--cautionary-fg`,
  `--informative-fg` and `--important-fg`) use step 200 in dark instead of
  step 50, which read as white. Error messages, validation borders, status
  dots and progress fills are affected.
- Dim `--mono-*` palette aliases use the mono ramp (they pointed at teak).

**Components**

- `Card`: `elevation="auto"` is the default and is the flat surface. `sm`,
  `md` and `lg` raise it to elevation levels 1 to 3; `none` is an outline.
- `NavigationDrawer`: 14rem wide (was 16), following density; items are
  `--font-size-sm`, and the current item is a quiet capsule.
  `NavigationDrawerLayout` sets the drawer and the content straight on the
  ground.
- `Button`: weight 450. Outline and secondary are raised controls.
- `Tabs` and `SegmentedControl`: a recessed track with a raised selected
  segment.
- `Table`: `align="right"` on headings and cells, tabular figures, smaller
  headings and tighter rows.
- `Badge`: a capsule at weight 500.
- `Banner`: square corners in every position; inline banners were rounded.
- `Toast`: a floating surface like a popover, with capsule action buttons.
- `NumberInput`: the steppers are the ends of the recessed field, not buttons
  beside it.
- `Input`: a custom `icon` is fitted to the field's icon size; it used to
  render at the icon's own size and could sit over the text.
