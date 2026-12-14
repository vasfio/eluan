# @eluan/tokens

## 0.7.0

### Minor Changes

- 22a316e: Motion. Eluan now has motion tokens, and its components move with them: quick, quiet and physical, with reduced motion handled by the tokens.

  **Tokens**

  - A new `motion.css` in `@eluan/tokens`, imported by `tokens.css`. Five durations (`--duration-xs` 100ms, `-sm` 150ms, `-md` 200ms, `-lg` 280ms, `-xl` 420ms), five curves (`--ease-out`, `--ease-in-out`, `--ease-sheet`, `--ease-state`, and `--ease-bubble`, a small spring drawn with `linear()` with a `cubic-bezier` fallback) and the amounts every move uses (`--motion-press-scale`, `--motion-pop-scale`, `--motion-shift`, `--motion-stagger` and a few recipe-level ones such as `--motion-slide-duration`, `--motion-bubble-lead-duration`, `--motion-bubble-trail-duration`, `--motion-bubble-stretch` and `--motion-spin-duration`).
  - Reduced motion is done by these variables. Under `prefers-reduced-motion: reduce`, or `data-motion="reduced"`, scales and travel go to rest and slides become instant, while fades, colour changes and loops keep running. `data-motion="none"` also takes every duration to near zero.
  - The `durations` and `easings` exports carry the new scale (`durations.xs`…`xl`, `easings.out`, `inOut`, `sheet`, `state`, `bubble`, `bubbleSpring`, `linear`). The old keys (`fastest`…`slowest`, `easeIn`, `easeOut`, `easeInOut`) are still there with their old values and are deprecated. A new `motion` export carries the amounts, and `motionPreferences` / `MotionPreference` the values of the new axis.

  **Components**

  - Raised controls press in: Button, Toggle, ToggleGroup, Pagination and clickable Card.
  - The SegmentedControl and Tabs segments bubble: the selected pill stretches towards the new choice, leading edge first, and lands on a small spring. A resize or first paint puts it in place without animating (it used to ease to a new size). Switch thumbs land on the same spring and stretch towards their far side while pressed. Reduced motion makes all of it instant.
  - Checkbox ticks and RadioGroup dots spring in from half size on the same curve (`--motion-bubble-mark-scale`) and leave with a quick fade.
  - DropdownMenu, Popover, HoverCard, Menubar and the other floating surfaces grow from their trigger and leave faster than they came. Select pops in the same way and closes at once. ContextMenu appears at once and fades out. Menu-row highlights are instant.
  - Dialog rises from the centre over a fading scrim; Sheet slides from its edge with a longer, softer curve.
  - Accordion and Collapsible content opens in place. Drawer and NavigationDrawer open and close their width over 200ms (was 300ms).
  - `FooterStagger` uses the shared stagger timing (280ms per child, 40ms apart, six steps at most). Its `delayMs` prop is deprecated and ignored.
  - Stepper's focus ring is a 1px outline instead of a box-shadow ring, so it appears at once.
  - Spinner and Skeleton keep running under reduced motion (the spinner turns slower) instead of freezing.
  - Hover colours apply only with a mouse or trackpad (`(hover: hover) and (pointer: fine)`), so they don't stick after a tap.
  - `data-motion` (and the tokens' reduced motion) does not reach Toast, which keeps Sonner's own animation, or Carousel's scrolling, which Embla drives.
  - Tooltip waits 400ms before the first tip (was 200ms), then opens the next at once for 300ms (`skipDelayDuration`). Pass `delayDuration` to `TooltipProvider` to keep the old delay.

  **EluanProvider**

  - A new `motion` axis: `defaultMotion`, and `motion` / `setMotion` from `useEluanTheme()`, with the values `"system"` (default), `"reduced"` and `"none"`. `"system"` writes no attribute, so the OS setting decides; the others write `data-motion` on the target and are saved like the other axes.

  **Breaking for apps that relied on it:** `@eluan/core`'s stylesheet no longer defines the global keyframes `accordion-down`, `accordion-up`, `dropdown-unroll`, `dropdown-roll-up`, `fade-in` and `footerFadeIn`. Nothing in Eluan used them; an app that named them in its own `animation` needs its own keyframes. The stylesheet also no longer has the blanket `prefers-reduced-motion` rule that forced every animation and transition on the page, your own included, to 0.01ms with `!important`. Eluan's components don't need it any more. If your own animations relied on it to go quiet, write them with the `--duration-*`, `--ease-*` and `--motion-*` tokens (movement from `--motion-*` amounts is removed under reduced motion, and they also follow the new `data-motion` setting), or gate them on `prefers-reduced-motion` yourself.

  Also note: `CollapsibleContent` and `AccordionContent` now carry a collapse animation that ends at height 0. If you keep the content mounted with `forceMount` and style the closed state yourself (a peek height, say), set `animation: none` on it.

  **`eluan check`**

  - A new `raw-motion` rule reports a literal duration (`300ms`, `0.2s`) or curve (`cubic-bezier(…)`, `steps(…)`, `ease-in`, `ease-out`, `ease-in-out`) on a `transition` or `animation` property, in stylesheets and in style objects (`transitionDuration: "150ms"`), and names the token to use. `0s`, `ease`, `linear` and token values pass.
  - A new `no-transition-all` rule reports `transition: all` and `transitionProperty: "all"`.
  - The stylesheet rule that reported every `transition` and `animation` declaration is gone; what was left of it, for `box-shadow`, is now called `no-shadow`.

  **Agent skill**

  - `foundations/motion.md` is rewritten for the tokens, and the component pages describe their new motion.

## 0.6.1

### Patch Changes

- 4985a24: Tinted greys keep their tint where two of them are mixed. The tokens mixed colours with `color-mix(in oklch, …)`, and a browser drops the hue of a low-chroma colour given as hex in that space, so a generated theme's dark hairlines, dim surfaces and quiet fills drifted toward pink. Every mix is now `color-mix(in oklab, …)`, and the generator resolves mixes the same way. The built-in theme looks the same.

## 0.6.0

### Minor Changes

- dcd3be6: One look, a new default theme, an app type scale and density that leaves text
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

## 0.5.0

### Minor Changes

- eae2cd3: New `--action-neutral-bg`, `--action-neutral-bg-hover` and `--action-neutral-fg`
  theme tokens for the Secondary button, which was the last component reading
  the grey aliases directly. `minimal` points them at `--backgrounds-tertiary`,
  `--backgrounds-quaternary` and `--foregrounds-primary`, so the button looks the
  same. Generated themes set them on the same steps and check the text against
  both fills; at a 7:1 floor that moves dim Secondary text to black, since the
  hover fill only reached 6.55:1 before.
- 3fa660d: Density-aware text sizes and an inheriting tone for `Typography`.

  - New `--line-height-*` and `--letter-spacing-*` aliases (`xs` to `5xl`) beside
    the `--font-size-*` ones. In every spacing density each pair sits on the
    same typeset step as its font size, so a density-aware size can still apply
    size, line height and tracking together.
  - `Typography` takes `size` (`"xs"` to `"5xl"`), which reads those three
    aliases instead of a fixed step, so app text re-flows with `data-spacing`
    like the components around it. It takes precedence over `step`.
  - `Typography` `tone` gains `"inherit"`, for text inside a coloured parent
    (a Banner, a Button, a link). The default stays `"default"`.

  Nothing existing changes.

### Patch Changes

- 7e4814f: Dark scrim behind Dialog and Sheet in dark mode.

  The Dialog and Sheet overlays painted `--container-fg` at 0.8 opacity. That
  token is near-white in dark mode, so opening a dialog washed the page out light
  behind a dark panel. Both overlays now read a new mode-aware `--overlay-bg`
  token: light and dim keep `--foregrounds-primary` (unchanged), and dark resolves
  to `--backgrounds-tertiary`, the darkest step of the neutral ramp.
  `@eluan/theme-generator` emits the token for generated themes (`neutral.950` in
  both modes).

- 1da7431: Visible keyboard focus everywhere, from a new `--focus-ring` token.

  Every focus outline read `--interactive-border`, a pale grey that measured
  1.26:1 on white and 1.31:1 in dark mode, so keyboard focus was effectively
  invisible across the library. A new mode-aware `--focus-ring` token clears 3:1
  on every page and panel ground in light, dim and dark, and stays distinct from
  the pressed fill. All focus outlines and box-shadow rings now use it; focused
  fields darken their border instead of fading it; Badge and MultiSelect remove
  buttons gained the focus ring they suppressed; Banner's dismiss button rings
  in the banner's text colour. `@eluan/theme-generator` emits `--focus-ring` for
  generated themes, contrast-checked at 3:1.

- fa1c852: Ghost button text clears 4.5:1 on panels in dim mode.

  In `minimal`, `--action-tertiary-fg` (Ghost and Toast cancel text) is now
  declared per mode in modes.css: `--mono-background` in light and dark as before,
  `--foregrounds-tertiary` (teak-800) in dim instead of teak-700, which was 4.36:1
  on the panel ground. It's now 6.79:1 on the page and 6.19:1 on the panel.

  In the theme generator, a semantic entry's `contrastAgainst` can list several
  grounds, and the hardest decides. `action-tertiary-fg` is checked against both
  `action-tertiary-bg` and `action-tertiary-bg-alt`, so in generated themes dim
  Ghost text moves one step deeper (3.95–4.46:1 on the panel before, 5.57–6.31:1
  now). `contrastAgainst` in `semantic.json` can therefore be an array;
  `contrastGrounds()` reads it as a list. Light and dark output are unchanged at
  the default floor.

- 286e3a7: Outline button text clears 4.5:1 on panels in dim mode, the same fix Ghost text
  got.

  In `minimal`, `--action-secondary-fg` moves to modes.css beside
  `--action-tertiary-fg`: `--mono-background` in light and dark as before,
  `--foregrounds-tertiary` (teak-800) in dim instead of teak-700 (4.36:1 on the
  panel before, 6.19:1 now). The Outline border keeps teak-700.

  The theme generator checks `action-secondary-fg` against both `container-bg`
  and `container-bg-alt`, so in generated themes dim Outline text moves one step
  deeper (3.95–4.47:1 on the panel before, 5.57–6.31:1 now). Light and dark
  output are unchanged at the default floor.

- 5223554: Outline and Dashed button hover is visible in every mode. In `minimal`,
  `--action-secondary-bg-hover` pointed at `--mono-tint`, which matched the
  panel in light and the page in dim, so hovering changed nothing. It now points
  at `--backgrounds-tertiary`, the fill Ghost hovers to.
- e6eace1: Readable destructive and positive text, and visible validation focus rings.

  `--destructive-fg` and `--positive-fg` now point one primitive step darker in
  light and dim mode, so text on the tinted Banner fill clears 4.5:1 (it was
  3.15–3.28:1 in light). `@eluan/theme-generator` checks both tokens against the
  tint for generated themes. Input's `validationTone="positive"` and
  `"destructive"` focus outlines ring in their tone colour instead of the pale
  tint they used before.

## 0.4.0

### Minor Changes

- 3d92455: Re-cut the `standard` spacing/sizing scale onto half-step rungs.

  `standard` was built from the same coarse primitive rungs as `compact` and
  `wide`, one notch up from compact — close enough that the two densities read
  almost alike. Both families gain the intermediate rungs the scale was missing,
  and `standard` moves onto them so it now lands visibly between the other two
  densities instead of hugging compact.

  **New primitives** (`primitives.css`, inserted in numeric order):

  - Spacing: `--spacing-space-6` (0.375rem), `-10` (0.625rem), `-14` (0.875rem),
    `-18` (1.125rem).
  - Sizing: `--sizing-size-14` (0.875rem), `-18` (1.125rem), `-22` (1.375rem),
    `-28` (1.75rem), `-36` (2.25rem), `-44` (2.75rem).

  **New `standard` values** (`compact` and `wide` are unchanged, as are the
  `--font-size-*` typeset-step mappings in every density):

  | Token           | before | after |     | Token        | before | after |
  | --------------- | ------ | ----- | --- | ------------ | ------ | ----- |
  | `--spacing-xxs` | 2      | 2     |     | `--size-xxs` | 16     | 14    |
  | `--spacing-xs`  | 4      | 4     |     | `--size-xs`  | 20     | 18    |
  | `--spacing-sm`  | 8      | 6     |     | `--size-sm`  | 24     | 22    |
  | `--spacing-md`  | 12     | 10    |     | `--size-md`  | 32     | 28    |
  | `--spacing-lg`  | 16     | 14    |     | `--size-lg`  | 40     | 36    |
  | `--spacing-xl`  | 20     | 18    |     | `--size-xl`  | 48     | 44    |
  | `--spacing-2xl` | 24     | 20    |     | `--size-2xl` | 64     | 56    |
  | `--spacing-3xl` | 40     | 32    |     | `--size-3xl` | 96     | 80    |
  | `--spacing-4xl` | 80     | 64    |     | `--size-4xl` | 160    | 120   |

  **Menubar and Tabs**: both had wider inline padding than block padding around
  their items, which read as a squashed pill at every density (2px by 4px in
  compact). The Menubar trigger, item, indicator item and label, and the Tabs
  trigger, now pad equally on both axes from `--spacing-sm`; the indicator and
  inset items keep their extra left offset for the check/radio slot. The Menubar
  root's fixed `height: var(--size-lg)` becomes `minHeight` — with even padding
  the trigger is taller than the fixed track in `wide`, and was being clipped.

- 1391285: Real font weights across the whole range.

  `@eluan/tokens` now loads Inter as a variable font (`@fontsource-variable/inter`,
  wght 100–900) instead of the two static 400/500 faces, and the `minimal` theme's
  `--font-heading` / `--font-body` stacks lead with `"Inter Variable"`. Because the
  axis is continuous, the latin subset costs roughly the same as the two static
  faces it replaces.

  `Typography` exposes the full range: `weight` now accepts `thin` (100),
  `extralight` (200), `light` (300), `normal` (400), `medium` (500), `semibold`
  (600), `bold` (700), `extrabold` (800) and `black` (900) — every one a real face
  rather than a browser-synthesized fake. Per-variant defaults are unchanged, so
  existing type keeps rendering exactly as before.

### Patch Changes

- 95dbf92: Form and overlay polish.

  - **Fieldset**: `FieldsetLegend` now sits one typeset step above `Label`
    (`--font-size-base` instead of `--font-size-sm`), and its trailing margin drops
    from `--spacing-lg` to `--spacing-xs` so a `FieldsetDescription` follows the
    legend instead of floating between it and the field group.
  - **InputOTP**: focus now matches `Input` — a 1px `--interactive-border` outline
    at `1px` offset plus a matching border colour, replacing the doubled
    box-shadow ring. `InputOTPSlot`'s active state uses the same treatment, so both
    the default and slot variants read as a focused `Input`.
  - **Tooltip**: new mode-aware `--tooltip-bg` token. Light and dim resolve to
    `--backgrounds-primary` (unchanged); dark resolves to `--backgrounds-tertiary`,
    the same value `--container-border` carries, so the tooltip's border disappears
    against its own background instead of ringing it. `@eluan/theme-generator`
    emits the token for generated themes.
  - **TreeView**: leaf rows render an aria-hidden spacer the width of the chevron,
    so icons at the same depth share a column. Indentation is token-based —
    `calc(var(--size-xxs) + var(--spacing-sm))` per level over a `--spacing-sm`
    base — which keeps a child's icon under its parent's label at every spacing
    density. `indentSize` still overrides it with raw px when passed explicitly.
  - **SearchInput**: grouped autocomplete headings are no longer uppercase and drop
    the tracking that went with the caps; groups after the first gain a
    `--spacing-xs` top margin to separate them from the group above.

## 0.3.0

### Minor Changes

- a242387: Replace static font-size primitives with a fluid typeset, add the `Typography` component, and swap Geist Mono for Paper Mono.

  **Fluid typeset (`@eluan/tokens`)**

  A new `typeset.css` defines a 12-step scale — `--font-size-step-6` down to
  `--font-size-step-neg3` — where every step is viewport-fluid. Each step is
  anchored at three viewport widths (480px / 748px / 1024px, matching
  `--viewports-screen-s|m|l`) and interpolated by a two-segment `clamp()`:
  small→medium from 480px to 748px, medium→large from 748px to 1024px, pinned to
  the end columns outside that range. The small column steps by a minor third
  (×1.2), the large column by a major third (×1.25), so wider viewports get more
  typographic contrast. Type now resizes without a single media query in app code.

  Two companion families ship alongside the sizes and are meant to be applied
  together with them: `--line-height-step-*` (1.5 for steps neg3–0, 1.375 for 1–2,
  1.2 for 3–6) and `--letter-spacing-step-*` (`0em` up to step 1, tightening to
  `-0.03em` at step 6). The negative tracking gives display type the optical fit a
  dedicated "Tight" cut would, in `em` so it scales with the fluid size — no
  second font to download.

  **New `data-typeset` axis**

  `data-typeset="small" | "medium" | "large"` pins every step to that column's
  static value. Omitting the attribute (the default) keeps the scale fluid. Like
  the other axes it works on any element, so a subtree can be pinned while the
  page stays fluid. `EluanProvider` gains a `defaultTypeset` prop and
  `useEluanTheme()` gains `typeset` / `setTypeset`, with the state typed
  `"auto" | "small" | "medium" | "large"`. `"auto"` _removes_ the attribute and
  clears `eluan:typeset` from localStorage; only explicit pins are persisted.

  **Breaking: `--font-size-12` … `--font-size-60` are removed**

  The numeric font-size primitives are gone from `primitives.css`. The
  density-scaled `--font-size-xs` … `--font-size-5xl` aliases still exist and are
  the supported API, but they now select a _typeset step_ rather than a static
  primitive, and each density shifts the selection by one step — the same one-rung
  shift `--size-*` and `--spacing-*` already used:

  | Alias              | compact   | standard  | wide      |
  | ------------------ | --------- | --------- | --------- |
  | `--font-size-xs`   | step-neg3 | step-neg2 | step-neg1 |
  | `--font-size-base` | step-neg1 | step-0    | step-1    |
  | `--font-size-5xl`  | step-5    | step-6    | step-6    |

  **Migration** — replace any direct `var(--font-size-24)` style reference with
  either the alias closest to your intent (`var(--font-size-2xl)`) or an explicit
  step (`var(--font-size-step-3)`). Note that sizes now move with the viewport, so
  a layout that assumed a fixed px value may need its container constraints
  revisited. To opt out entirely, pin with `data-typeset`.

  **Breaking: Paper Mono replaces Geist Mono**

  `--font-mono` now resolves to `"Paper Mono"` and `@fontsource/geist-mono` has
  been dropped from `@eluan/tokens`' dependencies. Paper Mono is vendored inside
  the package as a variable WOFF2 (weight axis 100–800) at
  `dist/files/paper-mono-variable.woff2` and declared with a plain `@font-face` in
  `fonts-base.css`, so it needs no registry dependency and works offline. It is
  licensed under the SIL Open Font License 1.1 (Copyright 2025 The Paper Mono
  Project Authors); the full notice is in `THIRD_PARTY_NOTICES.md`. Anyone who
  imported `@fontsource/geist-mono` transitively through `@eluan/tokens` must now
  depend on it directly, and any theme that hard-coded `"Geist Mono"` in
  `--font-mono` should be updated.

  **New `Typography` component (`@eluan/core`)**

  The ergonomic front door to the typeset — it always applies a step's size, line
  height, and letter spacing as a set, so heading tracking can never drift from
  the size.

  ```tsx
  <Typography variant="display">Ships fast</Typography>
  <Typography variant="body">Body copy on step-0.</Typography>
  <Typography variant="label" step="2">Any variant, any step</Typography>
  ```

  `variant` (`display | title | heading | subheading | lead | body | label |
caption`) selects a step, family, weight, and a default element (`h1`–`h4` for
  the headings, `p` for `lead`/`body`, `span` for `label`/`caption`). `step`
  overrides the size trio while keeping the variant's font and weight; `as` and
  `asChild` override the element; `weight` is capped at `medium` because no
  heavier face is loaded; plus `family`, `tone`, `align`, and `truncate`.

  **Token exports**

  `@eluan/tokens` (re-exported from `@eluan/core`) adds `typeset`,
  `typesetAnchors`, `typesetSteps`, `lineHeightSteps`, `letterSpacingSteps`,
  `resolveTypesetSize(step, viewportWidthPx)`, and the `TypesetStep` /
  `TypesetViewport` types. `resolveTypesetSize` implements the same two-segment
  interpolation as the CSS, so `@eluan/native` and other non-CSS consumers render
  identically. `fontSizes` is now marked `@deprecated` but is unchanged and still
  exported.

  **Skeuomorphic token teardown completed (`@eluan/core`)**

  The `--skeuo-*` and `--slider-thumb-*` definitions were already removed from the
  token files, which left ~40 dead `var()` references across ten components
  resolving to their initial values. Those declarations are now deleted. Rendering
  is unchanged — the components already drew flat. The live parts of those rules
  were kept: solid `Button` variants still nudge down half a pixel when pressed,
  and the `Slider` thumb still sizes from `--size-xxs`.

- a242387: Add sizing primitives, author colour primitives in OKLCH, and drop the private `--tabs-*` token family.

  **Sizing primitives (`@eluan/tokens`)**

  The density-scaled `--size-*` tokens used to alias the spacing scale
  (`--size-md: var(--spacing-space-24)`), so component dimensions and layout
  spacing shared one set of primitives. `primitives.css` now carries numeric
  sizing steps alongside the existing t-shirt scale — `--sizing-size-12` through
  `--sizing-size-240` — and every `--size-*` token in the `compact`, `standard`,
  and `wide` blocks resolves through those instead. Values are unchanged: this is
  a pure aliasing refactor with no visual effect. `sizingSteps` is exported from
  `@eluan/tokens` for cross-platform parity; the existing `sizing` export (the
  t-shirt scale, a different set of values) is untouched.

  **Colour primitives are now OKLCH**

  All 233 colour primitives are declared as `oklch()` with the sRGB hex they were
  derived from kept as a trailing comment. Every value round-trips to its original
  hex (max deviation 0.47/255, and all 233 re-quantise to the identical 8-bit
  colour), so rendered colour is unchanged. The `concrete` ramp, already in OKLCH,
  was renormalised to the file-wide number format (lightness 4dp as a 0–1 number,
  chroma 4dp, hue 2dp) — same colours. `primitiveColors` in the JS export stays
  hex for cross-platform consumers.

  **Breaking: the `--tabs-*` tokens are gone**

  `Tabs` was the only component with a private token family. `[data-theme="minimal"]`
  no longer defines `--tabs-list-bg`, `--tabs-list-shadow`, `--tabs-list-radius`,
  `--tabs-list-padding`, `--tabs-list-gap`, `--tabs-trigger-radius`,
  `--tabs-trigger-fg`, `--tabs-trigger-hover-fg`, `--tabs-trigger-selected-bg`,
  `--tabs-trigger-selected-fg`, `--tabs-trigger-selected-surface`, or
  `--tabs-trigger-selected-shadow`. The component reads the generic semantic
  tokens directly (`--interactive-bg-alt`, `--interactive-fg-alt`,
  `--interactive-fg`, `--container-bg`, `--curves-md`, `--curves-sm`,
  `--spacing-xs`), matching how every other component is styled. The rendered
  appearance in `minimal` is identical.

  **Migration** — a custom theme that overrode any `--tabs-*` token silently loses
  that override. `Tabs` now follows the semantic tokens it shares with the rest of
  the system, so retheming it means moving those (`--interactive-bg-alt` for the
  track, `--container-bg` for the active cap, `--curves-*` for the corners). Tab
  styling that cannot be expressed through the shared semantics is no longer
  themeable from tokens alone.

## 0.2.0

### Minor Changes

- 0dd7768: Remove the `industrial-retro` theme. `minimal` is now the only built-in theme — everything else is a consumer theme built with `createTheme()` from `@eluan/core` or generated with `@eluan/theme-generator`.

  **Breaking changes**

  - The `[data-theme="industrial-retro"]` block is gone from `themes.css`. `data-theme="industrial-retro"` no longer resolves any tokens.
  - `themes` is now `["minimal"]`, and the `Theme` type narrows to `"minimal"`. `themeFonts` and `themeNeutrals` no longer carry an `industrial-retro` entry, and `loadThemeFonts("industrial-retro")` is no longer a valid call.
  - The `@eluan/tokens/fonts/industrial-retro` subpath export and its `fonts-industrial-retro.css` file are removed, as is the Geist (sans) `@import` from `@eluan/tokens/fonts/all`. Geist Mono is unaffected — it remains the shared monospace face in `fonts/base`. The unused `@fontsource/geist` dependency was dropped.
  - **The unthemed default look changes.** The `:root` block previously mirrored `industrial-retro`, aliasing `--color-neutral-*` to the warm `concrete` ramp. It now mirrors `minimal` and aliases the achromatic `mono` ramp. Any scope that renders without a `data-theme` attribute — bare `@eluan/tokens/css` usage, sub-trees outside the provider's target element — shifts from warm grey to neutral grey.

  **Migration**

  - Set `data-theme="minimal"` (or drop the attribute and take the `:root` default).
  - Swap `@import "@eluan/tokens/fonts/industrial-retro"` for `@import "@eluan/tokens/fonts/minimal"`, or load your own faces and point `--font-heading` / `--font-body` / `--font-mono` at them.
  - To keep the old look, recreate it as a custom theme: `createTheme({ name: "…", tokens: { … } })` re-aliasing `--color-neutral-*` to `--color-concrete-*` and setting the accent tokens you want. `@eluan/theme-generator` will build a complete, contrast-checked token set from your accent colors.

## 0.1.0

### Minor Changes

- f9fd64d: Initial public release of the Eluan design system under the `@eluan` npm scope.

---

_Earlier `1.0.x`–`2.0.0` entries in this file's history were published under the
former `@frolda` scope, before the rebrand to `@eluan`. They belong to a
different, now-unpublished versioning line and have been removed to avoid
confusion — the `@eluan/tokens` line starts at `0.1.0`._
