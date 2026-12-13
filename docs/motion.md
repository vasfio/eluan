# Eluan Motion

Status: **built, first version, unreleased.** Tokens are in `packages/tokens/src/motion.css`, recipes in `packages/core/src/components/motion-shared.ts`, and Storybook has a live page at Foundations/Motion. `docs/motion/specimen.standalone.html` is the signed-off prototype, with the old behaviour beside it.

Sources: Disney's twelve principles of animation, and Emil Kowalski's public skills (`emilkowalski/skills`: `emil-design-eng`, `choreograph`, the UI and performance cheatsheets). Where the two disagree with what Eluan does now, this follows them.

## Character

Quick, quiet, physical. Eluan's look already says what things are made of, and motion follows the material:

| Material | Things | How it moves |
| --- | --- | --- |
| Flat | cards, tables, rows | It doesn't. Colour only. |
| Raised | buttons, triggers | Presses in, comes back. |
| Recessed | wells, tracks | The thumb or segment bubbles inside: it stretches, then lands on a small spring. |
| Floating | menus, popovers, dialogs | Arrives from where it was called. |
| Sheets | side panels, drawers | Slides in from an edge. |

## Where Eluan was before this (0.7.2)

- 53 of ~70 transitions are `150ms cubic-bezier(0.4, 0, 0.2, 1)`, written as literals in each component. The token package exports `durations` and `easings`, and nothing reads them.
- Tooltip, Popover, DropdownMenu, Select, HoverCard, ContextMenu, Menubar, Dialog and Accordion open and close with no animation. The `accordion-down`, `dropdown-unroll` and `fade-in` keyframes in `globals.css` are unused.
- Five components use `transition: all` (Button, Card, Accordion, Pagination, Progress).
- Press feedback is a 0.5px nudge on solid buttons only.
- Menu rows fade their highlight over 150ms, which lags behind arrow keys.
- Hover styles are not gated on `(hover: hover)`, so they stick after a tap on touch screens.
- Reduced motion sets every duration to 0.01ms and every loop to one iteration, so Spinner and Skeleton freeze.

## Tokens

A new `motion.css` in `@eluan/tokens`.

| Token | Value | Use |
| --- | --- | --- |
| `--duration-xs` | 100ms | press down, small things leaving |
| `--duration-sm` | 150ms | hover and colour, press release, tooltips, ticks |
| `--duration-md` | 200ms | menus, popovers, selects, thumbs and segments |
| `--duration-lg` | 280ms | dialogs, accordions, list entrances |
| `--duration-xl` | 420ms | sheets and drawers only |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | entering, leaving, pressing |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | moving while on screen |
| `--ease-sheet` | `cubic-bezier(0.32, 0.72, 0, 1)` | sheets and drawers |
| `--ease-state` | `ease` | colour changes |
| `--ease-bubble` | `cubic-bezier(0.34, 1.4, 0.64, 1)`, upgraded to a `linear()` spring under `@supports` | a pill or thumb landing in its well |
| `--motion-press-scale` | 0.97 | how far a raised control gives |
| `--motion-pop-scale` | 0.96 | the size a floating surface starts from |
| `--motion-shift` | 4px | how far a floating surface travels from its trigger |
| `--motion-stagger` | 40ms | gap between rows entering in sequence |
| `--motion-bubble-lead-duration` | `--duration-md` (200ms) | a pill's leading edge leaving for the new segment |
| `--motion-bubble-trail-duration` | `--duration-xl` (420ms) | its trailing edge following, and a switch thumb landing |
| `--motion-bubble-stretch` | 4px | how far a switch thumb stretches towards its far side while pressed |
| `--motion-bubble-mark-scale` | 0.5 | the size a checkbox tick or radio dot springs up from |

`--ease-bubble` is a damped spring (damping ratio 0.6: about 9% overshoot, one visible rebound) drawn with `linear()`; browsers without `linear()` get the `cubic-bezier` fallback, a single smaller overshoot. The `linear()` points are generated from the spring equation; see the comment in `motion.css`. All three `--motion-bubble-*` values go to 0 under reduced motion and `data-motion="none"`.

Nothing eases in. Spinners and progress use `linear`.

## Recipes

| Recipe | Move | Timing |
| --- | --- | --- |
| state | colour, background, border, shadow | sm, ease-state |
| press | scale to 0.97 | xs down, sm up, ease-out |
| slide | translate inside a well | md, ease-in-out |
| bubble | a pill stretching between segments, its leading edge first, and landing on a spring; a switch thumb landing on a spring and stretching 4px while pressed | lead md, ease-out; trail and thumb xl, ease-bubble; stretch xs down, sm up |
| pop | scale 0.96 + 4px + fade, from the trigger | md in, sm out, ease-out |
| tip | same as pop, smaller | sm in, xs out; 400ms delay, then instant hand-off |
| rise | scale 0.96 + fade from centre, scrim fades | lg in, md out, ease-out |
| sheet | translate 100% from an edge | xl in, lg out, ease-sheet |
| collapse | height opens in place, text fades | lg open, md close, ease-out |
| swap | fade + scale 0.9 + blur 2px | sm, ease-out |
| stagger | 8px + fade per row, 40ms apart, six rows at most | lg, ease-out |
| loop | spin 0.8s linear; pulse 1.6s; caret blink 1s | runs until done |

## Rules

1. Frequency decides. Seen all day (command palette, keyboard shortcuts, arrow-key highlight, tab content, sort, paging): no animation. Many times a day (hover, repeat tooltips, menu rows): colour only or instant. Now and then: the recipes. Rarely: stagger and the long durations.
2. Leaving is faster than arriving.
3. Things start from 0.96, never from nothing, and from their trigger, never from their own centre. Dialogs are the exception: they come from the centre.
4. Only `transform` and `opacity` move. Collapse is the single layout animation.
5. Name the properties. No `transition: all`.
6. Hover styles sit behind `@media (hover: hover) and (pointer: fine)`.
7. Reduced motion removes movement and keeps opacity and colour. Loops keep running, slower.
8. Components read tokens. No literal duration or curve in a component file.

## The twelve principles

| Principle | In Eluan | Lives in |
| --- | --- | --- |
| Squash and stretch | a raised control gives 3%; a pill stretches in flight and lands on a small spring; a pressed switch thumb stretches | press, bubble |
| Anticipation | hover and pressed are the wind-up | state, press |
| Staging | one thing leads; the scrim supports the dialog | rise, sheet |
| Pose to pose | transitions between two states, interruptible | transitions before keyframes |
| Follow through, overlap | rows 40ms apart; text fades as its panel opens | stagger, collapse |
| Slow in, slow out | arrivals decelerate; moves ease both ways | `--ease-*` |
| Arcs | things travel from where they were called | transform-origin |
| Secondary action | chevron turns, icon swaps | swap, collapse |
| Timing | small and frequent is short; large and rare is long | `--duration-*` |
| Exaggeration | held back: 3–4% scale, 4–8px travel | `--motion-*` |
| Solid drawing | motion obeys the material | the look |
| Appeal | the same moves everywhere | the recipes |

## Component map

| Recipe | Components |
| --- | --- |
| state | Input and variants, Textarea, Select trigger, nav items, Table rows, Breadcrumb, links, Badge |
| press | Button, Toggle, ToggleGroup, Pagination, Stepper buttons, clickable Card, NumberInput steppers |
| slide | Progress, chevrons, Drawer and NavigationDrawer collapse (width) |
| bubble | Switch, SegmentedControl, Tabs, Checkbox tick, RadioGroup dot |
| pop | DropdownMenu, Select, Popover, ActionPopover, MultiSelect, DatePicker, DateTimePicker, Menubar, NavigationMenu, HoverCard |
| tip | Tooltip |
| rise | Dialog, AlertDialog |
| sheet | Sheet, NavigationDrawer on small screens |
| collapse | Accordion, Collapsible, TreeView |
| swap | CodeBlock copy, PasswordInput reveal |
| loop | Spinner, Skeleton, InputOTP caret, loading indicators in SearchInput and Media |
| none | Command and CommandDialog, ContextMenu (fade out only), static Card, Calendar, Slider while dragging, layout. Toast keeps Sonner's motion. |

## What the build changed from this plan

- Drawer is an in-layout panel, not an overlay, so it collapses by width on the slide timing instead of using the sheet recipe.
- Radix Select unmounts as soon as it closes, so its list pops in but has no exit.
- The sliding segment in SegmentedControl and Tabs is placed by its `left` and `right` edges (and `top`, `height`) instead of a translate and a width, so the capsule and its shadow stay crisp and the two edges can be timed apart: it bubbles (stretches towards the new segment and lands on a spring). It is absolutely positioned, so nothing reflows, but with Drawer's width that makes three layout animations, not the one Rule 4 names. Only a change of selection animates it: on first paint and on a resize it is simply in place.
- Switch, SegmentedControl and Tabs moved from slide to bubble after the first build, to feel more alive: `--ease-bubble` is a CSS `linear()` spring, still no JS animation.
- Checkbox ticks and radio dots spring in with the bubble curve (from half size) and leave with a quick fade, instead of sliding.
- Button has no loading state and Progress has no indeterminate mode, so neither got the recipe the map gave them.
- ContextMenu fades out over `--duration-xs`.
- Reduced motion keeps the pulse at its normal pace; only the spinner slows.
- `EluanProvider` has a `motion` setting (`system`, `reduced`, `none`) that writes `data-motion`.

## Build plan (done)

1. **Tokens.** `packages/tokens/src/motion.css`, imported by `tokens.css` and copied in the build. The TS `durations` and `easings` exports take the new values; a `motion` export carries the amounts. Reduced motion moves into this file: under `prefers-reduced-motion: reduce` the scales go to 1, the shift to 0, slide and collapse to 0ms. The blanket `!important` rule in `globals.css` goes.
2. **Recipes in core.** One internal module holds the keyframes and the recipe style objects, so a component picks a recipe instead of writing numbers. Radix unmounts on `animationend`, so pop, tip, rise and sheet are keyframes; state, press and slide are transitions.
3. **Components adopt the map.** Includes: transform-origin from Radix's own variable, instant menu-row highlight, the hover media query, a real sliding segment in SegmentedControl and Tabs, Tooltip delay 400ms with `skipDelayDuration`.
4. **Docs.** Rewrite `skills/eluan/foundations/motion.md` with the token table, a Storybook Foundations/Motion page built from the specimen, an `eluan check` rule for literal durations and curves, a changeset.

Not in this pass: a JS animation dependency, physics springs beyond the `linear()` curve, drag gestures, `packages/native`.
