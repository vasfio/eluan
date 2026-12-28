# @eluan/core

## 0.9.1

### Patch Changes

- 8305eca: `EmailInput` and `NumberInput` no longer slow down on long pasted input. Both
  checked the value with a pattern that could match the same text many ways, so
  a long near-miss (tens of thousands of digits followed by a letter, or a long
  `a@a.a.a…` string with a second `@`) took seconds to reject and froze the
  page. `NumberInput` now uses a pattern with one way to match, and `EmailInput`
  checks the address with index lookups. Each accepts and rejects exactly what it
  did before.

## 0.9.0

### Minor Changes

- 3d1fd76: **Breaking: every Button variant reads only its own `--action-*` tokens, named for it.** `default` reads `--action-primary-*`, `secondary` `--action-secondary-*`, `tertiary` `--action-tertiary-*`, `ghost` the new `--action-ghost-*`, `destructive` `--destructive-solid-*`. (The `dashed` variant is removed in this release: see `foundations-buttons-focus-tooltips.md`.) Every variant computes the same colours as before in light and dim, in every state. In dark, Secondary and Tertiary change on purpose (below); the other variants are unchanged.

  | Variant     | Tokens                                                                                                                                                                                                                                                                                                              |
  | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `default`   | `--action-primary-bg`, `-bg-hover`, `-bg-active`, `-fg`, `--action-primary-border`                                                                                                                                                                                                                                  |
  | `secondary` | `--action-secondary-fg`, `-border` (now read for the border; it is `--action-secondary-fg` by default), new `-bg` (the rest fill, which used to be `--interactive-bg-raised`), `-bg-hover`, `-bg-active`, new `-sheen` and `-shadow` (which used to be `--elevation-control-sheen` and `--elevation-control-solid`) |
  | `tertiary`  | `--action-tertiary-fg` (new meaning, below), `-bg`, `-bg-hover`, `-bg-active`, `-border`, `-border-hover`; the tints are laid over the new `--action-tertiary-bg-base`, which the component does not read                                                                                                           |
  | `ghost`     | new: `--action-ghost-fg`, `--action-ghost-fg-hover` (`--foregrounds-primary`), `--action-ghost-bg-hover` (`--interactive-bg-hover`)                                                                                                                                                                                 |

  `--action-neutral-*` stays: the Toast's cancel button reads it. The `--action-primary-*` state tokens no component reads (`-bg-selected`, `-bg-disabled`, `-bg-inverse`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse`) stay too, because `@eluan/theme-generator` themes set them.

  **One name changed meaning.** If you read or set it, check it:

  | Token                  | Was                                             | Is now                                                                                                                                                                                                                                |
  | ---------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `--action-tertiary-fg` | the Ghost button's ink, `--foregrounds-primary` | the Tertiary button's label: the accent mixed 45% toward `--foregrounds-primary`, the same colour as `--action-secondary-fg` but its own token, so a theme can set one without the other. For the Ghost ink, read `--action-ghost-fg` |

  **Removed**, nothing read them (`pnpm lint` now flags them):

  | Removed                                                                                                                                                                                      | Use instead                                                             |
  | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
  | `--action-tertiary-fg-alt`                                                                                                                                                                   | `--action-ghost-fg-hover` (the Ghost button's hover text)               |
  | `--action-secondary-bg-selected`, `-bg-disabled`, `-border-alt`, `-border-disabled`, `-border-inverse`, `-fg-alt`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse`               | nothing: no Button state used them (disabled buttons fade with opacity) |
  | `--action-tertiary-bg-alt`, `-bg-selected`, `-bg-disabled`, `-bg-inverse`, `-border-alt`, `-border-disabled`, `-border-inverse`, `-fg-active`, `-fg-selected`, `-fg-disabled`, `-fg-inverse` | nothing, as above                                                       |

  **Visual change: in dark mode, Secondary and Tertiary take the surface they sit on, and Secondary is flat.** Both used to be built on the raised fill (`--interactive-bg-raised`, a step lighter than the page in dark), and Secondary had the raised sheen and drop. In dark, Secondary now has no fill at rest, no sheen and no drop: just its accent border and label, with the accent laid thinly over whatever is behind it on hover and press (the accent at 6% and 10%). Tertiary's tints (8%, 12%, 16%) are laid over the surface behind it too. On the page, a card, a dialog, a popover or a sheet, the two buttons take that surface's colour. Each variant has its own per-mode tokens in `styles.css`: `--action-secondary-bg` (Secondary's rest fill), `--action-secondary-sheen` and `--action-secondary-shadow` (Secondary's material), and `--action-tertiary-bg-base` (what Tertiary's tints are laid over). In light and dim they are `var(--interactive-bg-raised)`, `var(--elevation-control-sheen)` and `var(--elevation-control-solid)`, so those modes compute exactly the same styles as before. In dark they are `transparent` and `none`. Secondary keeps its border, label and press scale.

  Measured in dark on the built-in theme: the WCAG contrast of the label on the tint over each surface, at rest / hover / pressed. Before, the buttons had their own fill, so the label did not depend on the surface; Secondary's figures were under its sheen at the top of the glyphs.

  | Dark                                             | Before               | After: ground (`--backgrounds-page`) | After: card, dialog, popover, sheet (`--container-bg`) | After: `--container-bg-alt` panel (Banner) | After: `--backgrounds-tertiary` panel |
  | ------------------------------------------------ | -------------------- | ------------------------------------ | ------------------------------------------------------ | ------------------------------------------ | ------------------------------------- |
  | Secondary label                                  | 4.71 / 4.49 / 4.26:1 | 8.65 / 8.14 / 7.76:1                 | 6.94 / 6.52 / 6.27:1                                   | 6.03 / 5.74 / 5.51:1                       | 5.18 / 4.92 / 4.80:1                  |
  | Tertiary label                                   | 4.73 / 4.50 / 5.59:1 | 7.97 / 7.59 / 7.18:1                 | 6.37 / 6.11 / 5.82:1                                   | 5.59 / 5.36 / 5.13:1                       | 4.87 / 4.67 / 4.52:1                  |
  | Tertiary tint vs the surface (ground and card)   | 1.24–1.92:1          | 1.09 / 1.14 / 1.20:1                 | 1.09 / 1.14 / 1.19:1                                   | 1.08 / 1.12 / 1.17:1                       | 1.06 / 1.11 / 1.15:1                  |
  | Tertiary border vs the surface (ground and card) | 1.82–2.78:1          | 1.52 / 2.05 / 2.16:1                 | 1.45 / 1.88 / 1.96:1                                   | 1.39 / 1.75 / 1.82:1                       | 1.32 / 1.63 / 1.67:1                  |

  Every label clears 4.5:1 on these surfaces, where it used to fall under it inside the glyphs on Secondary's hover and press. The Tertiary pressed tint needs no darkening, so it is the next step of the tint after hover, as in light and dim. The surfaces get lighter from left to right, and the labels have less to spare on the lighter ones. On `--backgrounds-quaternary` (neutral 700, which no component uses as a surface) both labels measure about 3.2:1, so don't place these buttons on it in dark.

  **`@eluan/theme-generator`**

  - **Generated themes set `--interactive-accent`**, the focus colour's input, in every mode: the second accent when you give one, otherwise a colour derived from the first (its complement on the OKLCH wheel, moved out of the error red's way; a quiet blue for a grey accent). The generator picks the step of its ramp (`primitives.secondary`, now always present) whose focus ring, as `styles.css` derives it per mode, clears 3:1 on the card, the ground and a raised control in light, dim and dark, and reports it under "Focus". Generated themes used to inherit `eluan`'s teal.
  - **Status colours keep their own hues.** Error, warning, success and info are anchored to fixed OKLCH hues (27, 75, 147, 255), step up to 16 degrees aside when the accent sits within 24 of one, and keep error and warning at least 44 degrees apart. Chroma is 90% of the accent's, but at least 0.14. A grey accent used to send all four to one blue, and a dark, greyish accent (`#2f3a40`) gave four near-identical colours. Status colours change for accents near a status hue (an orange accent's error is now a cooler red) and for low-chroma accents.
  - **The model follows the current token meanings.** The contrast pass now checks the Secondary label (the accent mixed toward the ink) on the card, the ground, its rest fill (`action-secondary-bg`: the raised fill in light and dim; in dark, the surface it sits on, modelled as the lightest one a component uses, `--container-bg-alt`) and its hover and pressed tints over that fill; the Tertiary label on its tint at rest, hover and pressed (over the same base as Secondary's); the Ghost ink on the card, the ground and its hover fill; `--interactive-fg-selected` on the quiet selected row (`--interactive-bg-selected`; the accent fill of checks and switches is `--interactive-bg-active`); the tooltip text on `--container-bg-inverse`; the focus ring at 3:1; and the default and destructive labels on rest, hover and pressed. It used to model the Secondary and Tertiary tokens as neutral greys, the selected row as the accent and the inverse container as `--foregrounds-secondary`. An accent label that falls short (a light or a dark, greyish accent) is moved toward the ink and stated in every mode.
  - Refs can now be a weighted OKLAB blend (`primary.500*55+neutral.800*45`, what a `color-mix()` gives) or a hex. New exports: `statusHues`, `autoSecondaryAccent`, `solveInteractiveAccent`, `focusRefs`, `parseBlend`, `blendRef`, `isBlendRef` and the status constants. The semantic map drops the secondary and tertiary tokens removed above and adds `interactive-bg-raised`, `action-secondary-bg`, `interactive-bg-inverse-hover`, `interactive-accent`, `interactive-border-focus`, `action-ghost-*` and `destructive-solid-*` (the last two, and the focus ring, are modelled only, not stated).

- 3d1fd76: Button: a deeper red destructive, defined edges, a flat tertiary and a one-colour secondary.

  **Breaking (visual)**

  - **Destructive is a deeper red.** `--destructive-solid-bg`, `-bg-hover` and `-bg-active` move from Torch Red 600/700/700 to Torch Red 700/800/900 in every mode: the same hue as before (oklch 29, against the accent's 38), a step darker (lightness 0.54 against the accent's 0.67), so it is told apart from the blaze-orange primary by depth. White on it measures 5.6:1 at rest, 7.6:1 on hover and 9.8:1 pressed (Torch Red 600 was 4.1:1). It matches the destructive tints, text and borders (`--destructive-bg`, `--destructive-fg`, …), which are Torch Red as before.
  - **Default and destructive draw a 1px edge** a step darker than the fill, under the sheen: new tokens `--action-primary-border` (`--action-primary-bg` mixed 18% toward black) and `--destructive-solid-border` (the same on `--destructive-solid-bg`). A theme can set either. The border is inside the box (border-box), so heights don't change and every size still lines up with Input and Select; text buttons gain the 2px of width the secondary button already had.
  - **Tertiary is flat.** No sheen and no drop any more: the accent tint plus a 1px accent border at 24% (`--action-tertiary-border`), 40% on hover and press (`--action-tertiary-border-hover`). It still presses like every button.
  - **Secondary's border is its label colour.** `--action-secondary-border` now resolves to `--action-secondary-fg` (the accent mixed 45% toward the ink), and the button reads `--action-secondary-fg` for both. It holds 4.5:1 or better on the card, the page, the raised fill and the hover and pressed tints in light, dim and dark (lowest: 4.62:1, pressed, dark). The border is darker than the old pure-accent border in light and dim and lighter in dark.

- 3d1fd76: **Breaking: the corner tokens for containers and controls are renamed into the curves scale.** Every corner now comes from one `--curves-*` family: `--curves-xxs` … `--curves-xl` for small parts, `--curves-container` for cards, tables, dialogs and panels, and `--curves-control` for controls. No token in the surface family is left. The old names are removed with no aliases; values are unchanged in every `data-curves` × `data-spacing` combination, and controls are still capsules.

  | Old                          | New                          |
  | ---------------------------- | ---------------------------- |
  | `--surface-radius`           | `--curves-container`         |
  | `--surface-radius-base`      | `--curves-container-base`    |
  | `--surface-radius-step`      | `--curves-container-step`    |
  | `--control-radius`           | `--curves-control`           |
  | `--control-radius-multiline` | `--curves-control-multiline` |

  To migrate, two find-and-replaces cover all five: `--surface-radius` → `--curves-container` and `--control-radius` → `--curves-control`. Every `@eluan/core` component reads the new names, so a custom stylesheet that still reads an old name gets no radius once you upgrade.

- 3d1fd76: Foundations: button hierarchy and material, one focus standard, inverse tooltips, thinner dark surfaces.

  **Breaking (visual and semantic)**

  - **Button `secondary` changed meaning.** It used to be the neutral grey fill. It is now the old `outline` look coloured from the brand accent: the raised surface with an accent border and accent text, accent-tinted on hover and press. If you used `variant="secondary"` for the grey fill, move to `variant="tertiary"` (or `ghost`).
  - **New Button `tertiary`.** A flat, soft accent tint with a faint accent border and accent text: quieter than `secondary`. The hierarchy is now `default` > `secondary` > `tertiary` > `ghost`.
  - **Button `outline` is deprecated.** It still type-checks and renders exactly as `secondary`. Replace `variant="outline"` with `variant="secondary"`.
  - **Button `dashed` is removed**, with no alias: `variant="dashed"` no longer type-checks or renders. Migration: use `variant="secondary"`, or `variant="tertiary"` for a quieter button.
  - **Button `destructive` is now solid.** A full red fill with white text (`--destructive-solid-bg`, `-bg-hover`, `-bg-active`, `-fg`), as prominent as the primary button. It was a red tint, and its pressed state put red text on a dark red fill; every state is now legible.
  - **Tooltips are inverse.** `Tooltip` content is a dark note with light text in light and dim modes and a light note with dark text in dark mode. New `--container-fg-inverse`; `--container-bg-inverse` is now `--foregrounds-primary` in every mode, and the border takes the fill.
  - **Focus ring tokens.** Keyboard focus now comes from the theme's second accent, new theme token `--interactive-accent` (teal, Blue Chill 600, in `eluan`). `--interactive-border-focus` is derived from it in `styles.css` per mode (as set in light, mixed 15% toward black in dim, 40% toward white in dark) so it clears 3:1 on the card, the ground and a raised control, and falls back to `--action-primary-bg` when a theme sets `--interactive-accent: initial`. `--elevation-focus` is a 3px halo of `--interactive-border-focus` at 22%; a focused field's border also reads `--interactive-border-focus`. The focus colour is no longer set per mode in `modes.css`. Custom themes built on `eluan` inherit the teal ring unless they set `--interactive-accent`.

  **Material**

  - Filled and raised buttons share one material: a top-to-bottom sheen over the fill and one light `0 1px 2px` drop. `--elevation-control-solid-sheen` now runs from white 14% to black 8%; new `--elevation-control-sheen` (white 6% to black 4%) for raised buttons. Filled buttons cast `--elevation-control-solid` (a light on the top edge and the `0 1px 2px` drop); the accent glow is gone. `--elevation-control` drops its `0 4px 10px` ambient layer, so select triggers, tabs and segmented controls get the same lighter drop. The secondary and tertiary buttons tint from `--action-primary-bg` (`--action-secondary-*`, `--action-tertiary-*`).

  **Dark surfaces**

  - Dark mode's elevation is fainter so floating surfaces read as a thin sheet of paper: `--elevation-ring` 9% → 5%, `--elevation-ring-strong` 14% → 9%, `--elevation-highlight` 8% → 4%, `--elevation-key` 45% → 32%, `--elevation-ambient` 30% → 22%. Cards, hover cards, popovers, menus, dialogs and sheets follow without component changes.

- 3d1fd76: Inputs and overlays: proportionate card and dialog type, visible card elevation, UI text in popovers, tighter command and multi-select rows, a subtle segmented control and a new slider.

  **Card**

  - Smaller, proportionate text and padding. `CardTitle` is `--font-size-lg` (was `--font-size-xl`) with its own line height and tracking; the card sets `--font-size-base` UI text instead of inheriting the page's fluid body size; padding is `--spacing-xl` (was `--spacing-2xl`), with `--spacing-md` between the header and the content.
  - Raised cards now show their shadow. `elevation="sm"`, `"md"` and `"lg"` use new tokens `--elevation-card-sm`, `-md` and `-lg`: each a soft shadow, firmer at the contact edge than `--elevation-1`/`-2` (which read as almost flat on a card), visibly deeper at each step, in light and dark. A `clickable` card rises to the `lg` step on hover and settles to `md` while pressed. The default (`auto`) stays flat.

  **Dialog**

  - `DialogContent` sets `--font-size-base` UI text with its line height and tracking, and pads `--spacing-2xl` (was `--spacing-lg`) with `--spacing-lg` between children.
  - `DialogTitle` keeps `--font-size-lg` but takes that step's line height and tracking (it was set solid, line height 1). `DialogDescription` takes its step's line height.
  - The close button is a `--size-md` square centred on the title's first line, with a hover fill, and `DialogHeader` keeps its width clear so a long title never runs under it. Its keyboard focus ring now shows (a `:focus` reset was hiding it).

  **Popover and HoverCard**

  - `PopoverContent` and `HoverCardContent` set UI text by default: `--font-size-sm`, its line height and normal tracking, so headings and text inside are compact without styling them.

  **Command and MultiSelect**

  - `CommandItem` matches DropdownMenu and Select items: `--spacing-sm` between an icon and the label and at the sides, `--font-size-sm` on its own line height. An icon passed straight into an item is fitted to `--size-xxs`.
  - `CommandInput density="compact"` is `--size-md` tall (was `--size-lg`), so MultiSelect's search row and option rows sit in scale with its trigger and chips. MultiSelect's chip-remove and clear buttons now show their keyboard focus ring.

  **SegmentedControl**

  - New `variant="subtle"`: no track (no fill, edge or shadow), and the selected segment takes a flat `--interactive-bg-selected` fill, a step darker than the page in light and dim and a step lighter in dark, with no raised shadow. The selection still slides with the bubble motion. `variant="default"` is unchanged.

  **Slider**

  - Restyled after Cloudflare's Kumo slider. The track is a sunken well (the segmented control's); the filled range is a raised neutral chip (`--interactive-bg-raised`, `--elevation-control`) that runs to the thumb, and the thumb is the chip's rounded end with a grip line, a grab cursor and a 2px focus ring. The range no longer uses the accent colour, and the thumb is no longer a separate knob.
  - New `showValue` prints each value in an inverse badge under its thumb and the minimum and maximum at the ends; `formatValue` formats them. Both are hidden from assistive technology.
  - New `size="sm"` for dense layouts. Disabled sliders render at 50% opacity, as disabled Buttons do.
  - The slider is taller than before (a `--size-md` thumb in a 3px well, the segmented control's height). Check layouts that placed it in a tight row.

- 3d1fd76: Navigation and wayfinding: quieter nav items, a compact Tabs, a monochrome Stepper, and a collapsed NavigationDrawer that keeps its brand and section breaks.

  **Banner**

  - No borders in any variant. A banner is a full-width strip at the top of the viewport (or of its region); its tinted fill separates it from the page. No hairline is added: every variant's fill differs from the page and card surfaces in light, dim and dark.

  **Footer**

  - **`FooterSocialLink` is a plain icon link, not a ghost Button.** Its icon is sized by the link (midway between `--size-xxs` and `--size-xs`: 16px at standard density, following density) whatever size it was drawn at, in muted ink that inks in on hover, with a small padded hit area pulled back by a negative margin. `FooterModernSocialLink` is now a deprecated alias of it (it was a round ghost Button).
  - **`FooterBrand` is opt-in.** With no `text` and no children it renders nothing; it used to show "ELUAN". Pass `text` or children to keep a brand block. The full-bleed `wordmark` was already opt-in; the Modern story no longer uses it.
  - Spacing: columns sit `--spacing-xl` apart and wrapped rows `--spacing-3xl` apart, so every section title has clear room above it; a title sits `--spacing-sm` above its own links. FooterBottom sits `--spacing-3xl` below the columns, FooterBrand keeps `--spacing-3xl` below its rule, and the `sm` / `default` / `lg` paddings move up one step (`--spacing-xl` / `--spacing-3xl` / 1.5 × `--spacing-3xl`).
  - The `modern` variant's titles, copyright and social icons were near-invisible (`--container-fg-alt` on the dark fill). They now use a muted ink mixed from the footer's own ink and fill, legible in every mode.

  **Header**

  - **Nav items are plain text links, not Buttons.** Muted ink at rest, full ink on hover, no fill, border or shadow. The current page (`active`) is full ink at medium weight with a hairline underline, never a raised or tinted button. Items without `href` render an unstyled `<button>` that looks the same, and now also get `aria-current="page"` when active. If you relied on the nav items being `Button` elements (for example, selecting them by Button classes), update that.

  **NavigationMenu**

  - The bar (`NavigationMenuList`) is now the one raised surface: `--container-bg` on `--elevation-1`. Triggers are quiet text on it: transparent, muted, `--size-md` tall, with a soft `--interactive-bg-hover` tint on hover and while open. They no longer sit on their own `--container-bg` fill, and focus shows the `--interactive-border-focus` outline instead of a fill.
  - `[data-active]` (the `active` link) is full ink at medium weight, no fill; it used to fill with `--interactive-bg-current`.
  - New `NavigationMenuBarLink`: a plain link in the bar that matches a trigger exactly, minus the chevron. New `NavigationMenuPanelLink`: a row link inside a panel. `navigationMenuTriggerStyle()` still returns the trigger's classes for router links. `NavigationMenuLink` stays the unstyled Radix link.

  **NavigationDrawer**

  - Collapsed to the icon rail, a group's `label` becomes a thin `--container-border-alt` separator between sections (none above the first group); the heading stays, visually hidden, for screen readers. It used to fade to transparent and leave a gap.
  - `NavigationDrawerToggle` uses the sidebar panel icons (`PanelLeftClose` / `PanelLeftOpen`) instead of chevrons.
  - New `collapsedMark` prop on `NavigationDrawerHeader`: shown in place of the children while collapsed, centred over the item icons. Pass your logomark. Without it the collapsed header stays empty, as before.

  **Pagination**

  - Every item shows a pointer cursor (Previous and Next showed the text cursor).
  - `PaginationLink` (and Previous / Next) render a `<button type="button">` when there is no `href`, so page state held in React stays focusable and keyboard-operable. With an `href` they are links, as before.
  - New `disabled` prop: renders a disabled `<button>` with `--interactive-fg-disabled` text, no hover and a not-allowed cursor.

  **Stepper**

  - Monochrome: completed is a solid ink disc (`--interactive-bg-inverse`) with an inverse check, current an ink ring with a semibold number, upcoming a hairline ring with a muted number; completed connectors are ink. The brand accent (`--interactive-bg-active`, `--action-primary-bg-hover`) is no longer used.

  **Tabs**

  - Compact: triggers are `--size-md` tall (as SegmentedControl's segment and a `sm` Button) with `--spacing-md` inline padding, down from `--spacing-sm` block and `--spacing-lg` inline padding; the list's inset is 3px, as SegmentedControl's track. On a coarse pointer triggers grow to `--size-lg`. Triggers show a pointer cursor. The sliding indicator is measured from the trigger, so it still lines up.

- 3d1fd76: **Breaking (visual): NavigationMenu's bar is flat.** `NavigationMenuList` no longer draws a background, an `--elevation-1` shadow or its own padding and radius. The bar sits straight on whatever holds it (a Header, the page ground); if it should read as raised, raise that container. Triggers and bar links are unchanged subtle text links, and the dropdown viewport keeps its floating surface (`--container-bg`, `--container-border`, `--elevation-4`).
- 3d1fd76: **Breaking: every token is now in a schema family.** The tokens that sat outside the schema (`--control-*`, `--nav-*`, `--item-*`, `--shell-*`, `--tooltip-*`, `--overlay-*`, `--focus-*`, `--accent-*`, `--density-*`) are renamed into the families every other token uses: `--backgrounds-*`, `--container-*`, `--interactive-*`, `--action-*`, `--destructive-*`, `--spacing-*` and `--elevation-*`. Nothing is kept under the old names. It is a rename, not a restyle: every component computes the same colours, borders and shadows in light, dim and dark as before.

  `styles.css` still declares the tokens that are built from other tokens (the raised and recessed control fills, the accent tints of the secondary and tertiary buttons, the focus colour), but they are ordinary schema tokens now, not a separate "look" layer. `pnpm lint` runs a new token lint (`scripts/lint-tokens.mjs`) that fails on any custom property outside the schema, on reads of tokens nothing defines, and on the old names below.

  | Old                                  | New                                                              |
  | ------------------------------------ | ---------------------------------------------------------------- |
  | `--shell-ground`                     | `--backgrounds-page`                                             |
  | `--overlay-bg`                       | `--backgrounds-overlay`                                          |
  | `--tooltip-bg`                       | `--container-bg-inverse`                                         |
  | `--tooltip-fg`                       | `--container-fg-inverse`                                         |
  | `--nav-active-bg`                    | `--interactive-bg-current`                                       |
  | `--nav-active-shadow`                | removed (it was `none`)                                          |
  | `--item-selected-bg`                 | `--interactive-bg-selected`                                      |
  | `--item-selected-fg`                 | `--interactive-fg-selected`                                      |
  | `--control-bg`                       | `--interactive-bg-raised`                                        |
  | `--control-bg-hover`                 | `--interactive-bg-raised-hover`                                  |
  | `--control-thumb-bg`                 | `--interactive-bg-thumb`                                         |
  | `--control-well-bg`                  | `--interactive-bg-well`                                          |
  | `--control-well-fg`                  | `--interactive-fg-well`                                          |
  | `--control-field-bg`                 | `--interactive-bg-field`                                         |
  | `--control-field-border`             | `--interactive-border-field`                                     |
  | `--focus-ring`                       | `--interactive-border-focus`                                     |
  | `--control-focus-border`             | `--interactive-border-focus` (it was an alias of `--focus-ring`) |
  | `--focus-ring-mix`                   | `--interactive-border-focus-mix`                                 |
  | `--accent-secondary`                 | `--interactive-accent`                                           |
  | `--control-primary-border`           | `--action-primary-border`                                        |
  | `--control-destructive-border`       | `--destructive-solid-border`                                     |
  | `--control-accent-fg`                | `--action-secondary-fg`                                          |
  | `--control-accent-border`            | `--action-secondary-border`                                      |
  | `--control-accent-bg-hover`          | `--action-secondary-bg-hover`                                    |
  | `--control-accent-bg-active`         | `--action-secondary-bg-active`                                   |
  | `--control-accent-tint`              | `--action-tertiary-bg`                                           |
  | `--control-accent-tint-hover`        | `--action-tertiary-bg-hover`                                     |
  | `--control-accent-tint-active`       | `--action-tertiary-bg-active`                                    |
  | `--control-accent-tint-border`       | `--action-tertiary-border`                                       |
  | `--control-accent-tint-border-hover` | `--action-tertiary-border-hover`                                 |
  | `--control-shadow`                   | `--elevation-control`                                            |
  | `--control-sheen`                    | `--elevation-control-sheen`                                      |
  | `--control-solid-shadow`             | `--elevation-control-solid`                                      |
  | `--control-solid-sheen`              | `--elevation-control-solid-sheen`                                |
  | `--control-thumb-shadow`             | `--elevation-thumb`                                              |
  | `--control-well-shadow`              | `--elevation-well`                                               |
  | `--control-field-shadow`             | `--elevation-field`                                              |
  | `--control-focus-ring`               | `--elevation-focus`                                              |
  | `--density-step`                     | `--spacing-density-step`                                         |

  Most old names were aliases of an `--elevation-*` token, which you can now read directly.

  **Six of the new names already existed with a different value.** If you read or set one of these, check it:

  | Token                                                                                                               | Was                                                                              | Is now                                                                                                                                                                                                                |
  | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `--interactive-bg-selected`, `--interactive-fg-selected`                                                            | the accent fill and its text (switches, checks, radios, the chosen calendar day) | the quiet selected row (was `--item-selected-*`). For the accent, read `--interactive-bg-active` / `--interactive-fg-active`, which have the same value the old names had                                             |
  | `--container-bg-inverse`                                                                                            | `--foregrounds-secondary` (only the Stepper's completed-step hover read it)      | the tooltip's inverse fill, `--foregrounds-primary` (was `--tooltip-bg`). The Stepper hover now reads the new `--interactive-bg-inverse-hover` (`--foregrounds-secondary`)                                            |
  | `--action-secondary-fg`, `--action-secondary-border`, `--action-secondary-bg-hover`, `--action-secondary-bg-active` | neutral greys, read only by the `dashed` Button in 0.8.0                         | the accent-tinted Secondary button (were `--control-accent-*`). The `dashed` Button is removed in this release (see `foundations-buttons-focus-tooltips.md`)                                                          |
  | `--action-tertiary-bg`, `--action-tertiary-bg-hover`, `--action-tertiary-bg-active`, `--action-tertiary-border`     | neutral greys no component read                                                  | the Tertiary button's accent tint (were `--control-accent-tint*`). `--action-tertiary-fg` is re-valued as well (now the Tertiary label) and the Ghost button reads `--action-ghost-*`: see `action-variant-tokens.md` |

  `--container-fg-inverse` keeps its value but is now declared per mode in `modes.css`, next to `--container-bg-inverse`.

  New token: `--interactive-bg-inverse-hover` (above).

  To migrate, replace each old name with its new one, matching whole names (so `--control-bg` does not match inside `--control-bg-hover`), then check any use of the six re-valued names. The `eluan` CLI no longer flags `--backgrounds-page` and `--backgrounds-overlay` as mode-layer tokens.

- 3d1fd76: **New: `TooltipGroup` and `TooltipGroupItem`**, exported next to `Tooltip` from `@eluan/core`.

  Wrap a row (or rail) of icon buttons in `TooltipGroup` and each trigger in `TooltipGroupItem label="…"`: they share one tooltip that travels and resizes between triggers instead of closing and reopening, while the label cross-fades. The first tip waits 400ms and pops like a Tooltip (keyboard focus opens at once); leaving the group or pressing Escape closes it with the normal exit. It needs no `TooltipProvider`, is inverse like every tooltip (`--container-bg-inverse`, `--container-fg-inverse`), and its travel is timed by the shared motion tokens (`--motion-bubble-lead-duration`, `--motion-bubble-trail-duration`, `--ease-out`, `--ease-bubble`), so reduced motion makes it jump and `data-motion="none"` stills it. Props: `side`, `sideOffset`, `delayDuration`, `skipDelayDuration`, `closeDelay`, `container`.

  The prototype (`tooltip-group.prototype.tsx`, Storybook "Prototypes/TooltipGroup") is gone; its stories are now under Components/Tooltip.

### Patch Changes

- 3d1fd76: Keyboard focus rings that never showed, and a flat country select in PhoneInput.

  - **Focus rings now show.** StyleX emits `:focus` after `:focus-visible` at the same specificity, so a `":focus": { outlineStyle: "none" }` reset hid the ring on keyboard focus. Removed from Badge (root and remove button), Banner dismiss, Footer social links, Header nav links, Media controls, NavigationDrawer items, NavigationMenu triggers and links, RadioGroup items, Select trigger, Sheet close and Stepper steps. TreeView keeps its ring and moves its outline reset into `:focus-visible`. A test guards against the reset coming back.
  - **Rings added where there were none** (the browser's default ring, or nothing): AccordionTrigger, BreadcrumbLink, clickable Card, CodeBlock language and copy buttons, FileInput's Choose button, dropzone and remove buttons, the password reveal button in Input, Menubar triggers, toast action, cancel and close buttons, and RichText, which now rings the whole field (border and `--elevation-focus` halo) while the editor has focus. All use `--interactive-border-focus` (1px outline, 1px offset) or the field halo.
  - **Calendar's month and year selects** keep the trigger's focus outline; `calendarCaption` no longer removes it.
  - **FileInput's hidden native input** is out of the Tab order; the Choose button or dropzone is the Tab stop.
  - **PhoneInput's country select is flat.** SelectTrigger `variant="countryCode"` is no longer a raised control: it takes the field's fill, border and inner shade, squared at the end, so the dial code and the number read as one field with a hairline between them. Focus rings it as a field. The default Select trigger is unchanged.

- 3d1fd76: Motion: Carousel's Previous and Next buttons (and arrow keys) jump to the slide instead of scrolling when reduced motion or `data-motion="none"` is on (Embla animates in JS, which the motion tokens can't reach, so it now reads `--motion-slide-duration`). A new guard test fails when a component file writes a raw duration, a curve, its own keyframes or its own transition timing, or when a stylesheet other than `motion.css` declares a transition or animation.
- 3d1fd76: **Breaking: `--surface-bg`, `--surface-border` and `--surface-shadow` are removed.** They were leftover aliases from the old multi-look system and only pointed at `--container-bg`, `--container-border` and `none`. Card and Fieldset now read `--container-bg` and `--container-border` directly (a flat card's shadow is `none`), and `--interactive-bg-current` points at `--container-border`. If you overrode one of the three, override `--container-bg` or `--container-border` instead (note those also colour other surfaces); if you read one, read the container token. The corner radius that used to sit beside them has moved into the curves scale as `--curves-container` (see the curves rename changeset).
- Updated dependencies [3d1fd76]
- Updated dependencies [3d1fd76]
- Updated dependencies [3d1fd76]
- Updated dependencies [3d1fd76]
- Updated dependencies [3d1fd76]
- Updated dependencies [3d1fd76]
- Updated dependencies [3d1fd76]
  - @eluan/tokens@0.8.0

## 0.8.0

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

### Patch Changes

- Updated dependencies [22a316e]
  - @eluan/tokens@0.7.0

## 0.7.2

### Patch Changes

- 19b9c6d: `eluan check` no longer reports custom properties set to raw colours inside a `[data-theme-custom="…"]` rule, so a generated theme shipped as a static stylesheet yields no findings. Every selector in the rule's list has to name `[data-theme-custom`; `@media` and `@layer` around it, and nested `&[…]` rules inside it, are followed. Normal properties with a raw colour in that block, and custom properties with a raw colour in any other rule, are still reported.
- 8e7a770: `CommandSearch` now behaves like `SearchInput`. It dropped `onValueChange`, so a controlled `value` made the field read-only, and `onSearch`, `onClear`, `loading`, `showClearButton`, `searchOnEnter` and `debounceMs` did nothing. It now shares SearchInput's implementation: controlled and uncontrolled use both work, Enter runs `onSearch`, Escape clears. The ⌘ hint shows while the field is empty; once it has a value the clear button (or the spinner while `loading`) takes its place.
- 963119a: Prop docs match what the components do. `Typography`'s `size` reads the `--font-size-*` aliases, which are the same in every density; it no longer claims to follow `data-spacing`. `Button`'s `shape` has no visible effect, since every button is already a capsule; it stays for compatibility.
- 6e1725b: DropdownMenuCheckboxItem and DropdownMenuRadioItem keep a `--spacing-sm` gap between the label and the checkbox or radio indicator, the same gap a plain item puts between its icon, label and shortcut. A long label at the menu's minimum width no longer touches the indicator.
- dc20606: Pagination no longer points its hover text colour at `--interactive-fg-hover`, a token that doesn't exist. Hovered page links keep `--interactive-fg`.
- c44b359: PopoverContent keeps 8px from the viewport edges by default (`collisionPadding={8}`, as HoverCard already does) and is never taller than the room Radix measures between the trigger and the viewport edge, scrolling past it. DatePicker, DateRangePicker and DateTimePicker popovers no longer sit flush against or run past the edge of the viewport.
- 5a9da7e: RichText creates its TipTap editor after mount (`immediatelyRender: false`), so it no longer logs TipTap's SSR warning under server rendering. Until the editor exists the toolbar renders with every button disabled and the editing area keeps its `minHeight`, so nothing shifts when it arrives. RichTextToolbar also renders, disabled, while its `editor` is `null`.
- 75e8ee4: SheetContent stacks its children in a column instead of grid rows that shared the panel height. In a left or right sheet the header and body sit at the top and SheetFooter is pinned to the bottom, and a panel taller than the viewport scrolls. Top and bottom sheets stay as tall as their content.

## 0.7.1

### Patch Changes

- 4985a24: Tinted greys keep their tint where two of them are mixed. The tokens mixed colours with `color-mix(in oklch, …)`, and a browser drops the hue of a low-chroma colour given as hex in that space, so a generated theme's dark hairlines, dim surfaces and quiet fills drifted toward pink. Every mix is now `color-mix(in oklab, …)`, and the generator resolves mixes the same way. The built-in theme looks the same.
- 4f36a4c: Agent skill: the app shell, Card and NavigationDrawer pages describe the look as it ships. The shell is one ground with no raised content panel, and a card is flat by default. The token export no longer names a package version, which went stale on each release, and the packages include their changelog.
- Updated dependencies [4985a24]
  - @eluan/tokens@0.6.1

## 0.7.0

### Minor Changes

- fb2f674: `@eluan/core` ships an `eluan` command and a wider agent skill.

  - `npx @eluan/core skill install` copies the agent skill into `.claude/skills/eluan`
    and adds a block to `CLAUDE.md` (and `AGENTS.md` when present) that tells
    agents to read it. `npx @eluan/core skill status` reports a missing or stale copy.
    Before, the skill only sat in `node_modules`, where no agent looked.
  - `npx @eluan/core check [--app] [paths]` checks app source against the skill's
    mechanical rules: raw colours and lengths, `className` or `style` on Eluan
    components, arithmetic on scale tokens, primitive tokens, Radix imports,
    hand-sized Lucide icons and, with `--app`, the app-screen type ramp.
  - The skill now separates app screens from content pages, with a type ramp for
    each, and adds `patterns/app-shell.md` and `patterns/dashboard.md`: the
    shell, page header, sections, region states, stat tiles, numeric columns and
    charts, composed from existing components.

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

### Patch Changes

- Updated dependencies [dcd3be6]
  - @eluan/tokens@0.6.0

## 0.6.0

### Minor Changes

- c0b80d8: Ship the Eluan agent skill with the package.

  `@eluan/core` now includes `skills/eluan`: a router `SKILL.md`, a `DESIGN.md`
  token export, foundations, one guideline file per component and five patterns,
  written for coding agents that build UI with Eluan. Install it for Claude Code
  with `cp -r node_modules/@eluan/core/skills/eluan .claude/skills/eluan`.

- 49fceb3: Generated themes work in light and dark mode, with brighter dark colours.

  `createTheme()` takes per-mode overrides: `createTheme({ name, tokens, modes: { dark } })`
  adds a `[data-theme-custom][data-mode]` rule per mode, so a custom theme can
  carry its own dark values instead of reusing its light ones.

  `generateTheme()` returns the theme ready to use in both modes:
  `customTheme` goes straight into `<EluanProvider customThemes>`, and
  `createThemeOptions` (`{ tokens, modes: { dark } }`) spreads into
  `createTheme()`. Both layer on `minimal`, keeping its fonts.
  The CLI writes them as `custom-theme.css` and `create-theme.json`.

  Dark mode now resolves against a lifted copy of the colour ramps
  (`primitivesDark`): a new `darkLift` option (default 0.08, 0 turns it off,
  `--dark-lift` on the CLI) raises OKLCH lightness on the mid steps so accents
  and status colours stay vivid on a dark ground. Contrast is still checked for
  every pair in both modes; light-mode output is unchanged.

- 263b801: Layout primitives: `Stack`, `Row`, `Grid`, `Box`, `Icon` and `VisuallyHidden`.

  Apps can now lay out whole pages from Eluan tokens alone, with no utility
  framework and no hand-written spacing. `gap` and `pad` / `padX` / `padY` take
  `--spacing-*` token names (`"none"` to `"4xl"`), and `Icon` sizes an svg child
  to a `--size-*` token, so switching `data-spacing` re-flows the layout along
  with the components. `Grid` takes a column count (1–12), a raw
  `grid-template-columns` value, or both per breakpoint, keyed by Eluan's
  breakpoint names: `cols={{ base: 1, m: 2, l: 4 }}`. Like every Eluan component
  they take `as` and `asChild` and no `className` or `style`. Nothing existing
  changes.

  The bundled agent skill has a guideline file for each and its page-layout
  pattern now builds pages from them; `docs/layout.md` covers the rule (an Eluan
  component first, layout primitives between them, tokens only) and how to
  migrate from a utility framework.

- 2502728: Layout props for size, overlays and overflow, and more text tones.

  - `Box`, `Stack`, `Row` and `Grid` take:
    - `shrink`: `shrink={false}` holds an element at its content size in a flex parent.
    - `height` and `minHeight`: `"full"` (the parent's height) or `"screen"` (the viewport's, `100dvh`).
    - `position`: `"relative"` for an anchor, or `"absolute"`.
    - `inset`: `"fill"`, `"top"` or `"bottom"` pins an overlay to its anchor and positions it absolutely.
    - `overflow`: `"hidden"` or `"auto"`.
  - `Typography` `tone` gains `"positive"` and `"destructive"` for status text (`--positive-fg`, `--destructive-fg`), and `"interactive"` and `"interactive-muted"` for text on a control you build yourself (`--interactive-fg`, `--interactive-fg-alt`).
  - `Icon` takes `tone`, with the same values as Typography. It defaults to `"inherit"`, so existing icons keep the text colour around them.

  Nothing existing changes.

- 0e10220: NavigationDrawer: the mobile sheet closes when an item is clicked, and `asChild` works with router links.

  - **Mobile sheet state lives in the provider.** Below 768px the drawer was an
    uncontrolled Radix Sheet, so an app had no way to close it after navigating —
    `SheetClose` is skipped once a client-side router has called
    `preventDefault()` on the click. `NavigationDrawerProvider` (and
    `NavigationDrawerLayout`) now own the sheet's open state and accept
    `mobileOpen`, `defaultMobileOpen` and `onMobileOpenChange` to control it.
    `useNavigationDrawer()` exposes `mobileOpen` and `setMobileOpen`.
  - **Clicking a `NavigationDrawerItem` on mobile closes the sheet**, whether or
    not the click was default-prevented, so `next/link` and `router.push()`
    handlers both work without workarounds such as dispatching an Escape keydown.
  - **`asChild` works with an icon.** The item passed its icon and label as two
    children to Radix `Slot`, which accepts only one, so
    `<NavigationDrawerItem asChild icon={…}><Link /></NavigationDrawerItem>`
    threw — and without an icon the item's styles landed on the label `<span>`
    instead of the link. The child is now marked with `Slottable`: the link
    receives the item styles, and the icon and truncating label render inside it.
  - `NavigationDrawerProviderProps` and `NavigationDrawerLayoutProps` are now
    exported types.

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

- 674a92e: `Typography` takes `tabular`, for tabular figures (`font-variant-numeric:
tabular-nums`): every digit the same width, so prices, counts and times line
  up in a column. Off by default.

### Patch Changes

- eae2cd3: New `--action-neutral-bg`, `--action-neutral-bg-hover` and `--action-neutral-fg`
  theme tokens for the Secondary button, which was the last component reading
  the grey aliases directly. `minimal` points them at `--backgrounds-tertiary`,
  `--backgrounds-quaternary` and `--foregrounds-primary`, so the button looks the
  same. Generated themes set them on the same steps and check the text against
  both fills; at a 7:1 floor that moves dim Secondary text to black, since the
  hover fill only reached 6.55:1 before.
- c945a83: `Button` gets more room either side of its label at the small and default
  sizes. Side padding moves up one spacing step (`sm` → `md` for `size="sm"`,
  `md` → `lg` for the default size), so it grows with the height across the
  three sizes and every density instead of jumping at `lg`. The `input` and
  `inputMuted` variants keep `--spacing-md`, so DatePicker triggers still line
  up with Input and Select.
- 78a1ecc: Calendar draws its divider between side-by-side months again (two-month
  calendars and `DateRangePicker`, from a 640px viewport). The rule's selector
  was built from the months' StyleX className, several classes joined by spaces,
  so it matched nothing; the months now carry a static `eluan-calendar-months`
  class, like the calendar's other stable hooks.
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

- cb57896: Button's `ghost` variant reads `--action-tertiary-fg` (and
  `--action-tertiary-fg-alt` on hover) instead of `--foregrounds-secondary` and
  `--foregrounds-primary`, so custom and generated themes colour it like the rest
  of their tertiary actions. In `minimal` the hover colour is unchanged and the
  resting colour moves to `--mono-background`: near-black in light, near-white in
  dark, teak-700 in dim.
- e6eace1: Readable destructive and positive text, and visible validation focus rings.

  `--destructive-fg` and `--positive-fg` now point one primitive step darker in
  light and dim mode, so text on the tinted Banner fill clears 4.5:1 (it was
  3.15–3.28:1 in light). `@eluan/theme-generator` checks both tokens against the
  tint for generated themes. Input's `validationTone="positive"` and
  `"destructive"` focus outlines ring in their tone colour instead of the pale
  tint they used before.

- 30592d7: Components read theme tokens only, never the mode layer's grey aliases
  (`--backgrounds-*`, `--foregrounds-*`). Card's description uses
  `--interactive-fg-alt` (as Dialog and Sheet do), the Progress track
  `--container-border`, Calendar's month divider `--container-border-alt`, the
  SegmentedControl track `--interactive-bg-alt`, and Button's Ghost-family and
  input hovers `--interactive-bg-hover`. Faded and danger Ghost text use
  `--container-fg-alt`, hovering to `--container-fg`, like muted Ghost. In
  `minimal` every swap resolves to the same colour in every mode, so nothing
  changes on screen; custom themes now restyle these through the theme tokens
  they already set.
- Updated dependencies [eae2cd3]
- Updated dependencies [7e4814f]
- Updated dependencies [1da7431]
- Updated dependencies [fa1c852]
- Updated dependencies [286e3a7]
- Updated dependencies [5223554]
- Updated dependencies [e6eace1]
- Updated dependencies [3fa660d]
  - @eluan/tokens@0.5.0

## 0.5.1

### Patch Changes

- fce59c3: Fix invalid nested-button markup in MultiSelect. The trigger rendered chip
  remove and clear-all `<button>`s inside a `<button>` trigger — invalid HTML
  that broke React hydration in SSR apps. The trigger is now a
  `div[role="combobox"]` with keyboard handling (Enter/Space toggles,
  ArrowDown opens), matching FileInput's dropzone pattern. The forwarded ref
  type changed from `HTMLButtonElement` to `HTMLDivElement`.
- fce59c3: Portal `TooltipContent` and `HoverCardContent`, so they honour
  `PortalContainerProvider` / `EluanProvider portalContainer` like every other
  Eluan overlay. Both now accept an optional `container` prop to override the
  portal target per instance. Previously a scoped theme reached the trigger but
  not the tooltip or hover card.

## 0.5.0

### Minor Changes

- 4422c92: Add `PortalContainerProvider` / `usePortalContainer()` so portalled overlays stay inside a scoped theme.

  Radix `*Primitive.Portal` mounts into `document.body`, which puts overlay content outside any element carrying scoped `data-theme` / `data-mode` / `data-spacing` / `data-curves` / `data-typeset` attributes — a scoped region got a themed trigger but a default-themed popover.

  - New `PortalContainerProvider` (accepts an element or a ref object) and `usePortalContainer()`, both exported from the package root.
  - `EluanProvider` gains an optional `portalContainer` prop that forwards to it, so `target={el} portalContainer={el}` scopes a theme and its overlays in one step.
  - `PopoverContent`, `DropdownMenuContent`, `SelectContent`, `ContextMenuContent`, `DialogContent`, `SheetContent`, and `MenubarContent` read the context and accept an explicit `container` prop that overrides it.

  Behaviour is unchanged without a provider: overlays still portal to `document.body`.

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

- 7a43216: Composite component fixes: MultiSelect density, RichText tokens, Sheet motion.

  - **MultiSelect**: the chips broke at `data-spacing="compact"`, where
    `--spacing-xxs` resolves to `0`. The gap between tags and the gap between a
    tag's label and its remove button move to `--spacing-xs`, the remove icon
    sizes off `--font-size-xs` so it tracks the chip text, and the clear/backspace
    icon moves to `--size-xxs` so it matches the chevron beside it. The chip's
    hard-coded `calc(var(--font-size-xs) - 0.0625rem)` is now plain
    `--font-size-xs`.
  - **MultiSelect**: selected rows in the dropdown show a `Check` at the right
    edge of the option instead of an `X` with its own click handler — clicking
    anywhere on the row already toggles the selection.
  - **RichText**: the toolbar padding, the blockquote rule, and the inline `code`
    padding were raw `4px` / `0.125rem` values that ignored spacing density; they
    now read `--spacing-xs` / `--spacing-xxs`. Heading leading comes from
    `--line-height-step-*` instead of literals, so it stays paired with the
    typeset step each heading size lands on.
  - **Sheet**: opening and closing now animate. The styles transitioned
    `transform` between `[data-state]` values, but Radix mounts the content
    already in the open state, so nothing ever ran. `stylex.keyframes` per side
    slide the panel in from its anchored edge while fading in, and reverse on
    close; the overlay fades with it. Both are gated on
    `prefers-reduced-motion: reduce`.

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

- cad0fbf: Give nested "pill in a track" components an even inset on every density.

  `Tabs`, `SegmentedControl`, `Menubar` and `DropdownMenu` now follow one rule: the
  track's padding is the inset, uniform on all four sides; the inner element fills
  the track's inner box; and the inner radius is derived as
  `calc(var(--curves-md) - var(--spacing-xs))` so the corners nest on every
  curves × spacing combination.

  The track padding moved from `--spacing-xxs` (which collapses to `0` in compact,
  letting active segments and menu items sit flush against the track border) to
  `--spacing-xs`. `TabsList` and the `Menubar` root also drop their `minHeight` and
  stretch their children, so the trigger's own padding — not a fixed `--size-lg` —
  defines the height; previously a 32px track held a 22.6px trigger, giving a 4.7px
  vertical inset against a 2px horizontal one.

  Also fixes `InputOTP`: the digit input flashed a black outline on click because
  `transition-property: all` animated the outline from the browser's default focus
  ring to the 1px token ring. It now transitions the same explicit list `Input`
  uses, `color, background-color, border-color`.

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

- Updated dependencies [95dbf92]
- Updated dependencies [3d92455]
- Updated dependencies [1391285]
  - @eluan/tokens@0.4.0

## 0.4.1

### Patch Changes

- 3db8b14: Add a light-mode Prism syntax palette to CodeBlock.

  The syntax-highlight rules shipped only One Dark's hues, unscoped, while the
  CodeBlock card sits on `--container-bg-alt` — near-white in light mode. On that
  ground the palette measured 1.7–2.4:1 (class-name 1.73:1, string 2.02:1,
  punctuation 2.13:1, function 2.36:1), below even the 3:1 large-text tier.

  The One Dark rules remain the base and continue to serve dim and dark. A light
  palette now overrides them, scoped off the `data-mode` axis like the token
  layers: One Light's roles darkened until every token type clears ≥3.9:1 on the
  light card — keyword `#8f2a91`, string `#3f7d33`, number `#8a5a10`, function
  `#2b62c8`, class-name `#7d5c07`, operator `#0a6b87`, tag `#b03a2a`, punctuation
  `#4b5059`, comment `#5c6370` (unchanged).

## 0.4.0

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

### Patch Changes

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

- Updated dependencies [a242387]
- Updated dependencies [a242387]
  - @eluan/tokens@0.3.0

## 0.3.0

### Minor Changes

- 0dd7768: Remove the `industrial-retro` theme. `minimal` is now the only built-in theme, and consumer themeability via `createTheme()` is the story for every other look.

  **Breaking changes**

  - `EluanProvider`'s `defaultTheme` now defaults to `"minimal"` instead of `"industrial-retro"`. Apps that relied on the default get the minimal look.
  - `createTheme`'s `extends` now defaults to `"minimal"`, so custom themes inherit minimal's tokens unless told otherwise.
  - `"industrial-retro"` is no longer a valid theme name: it is rejected by the provider's theme validation (`setTheme("industrial-retro")` is ignored with a dev-mode warning) and `data-theme="industrial-retro"` no longer resolves any tokens. A persisted `eluan:theme` value of `"industrial-retro"` in `localStorage` is ignored, and the provider falls back to `defaultTheme`.
  - The re-exported `themes` array is now `["minimal"]` and the `Theme` type narrows accordingly.

  **Migration**

  - Pass `theme="minimal"` / `defaultTheme="minimal"`, or omit the prop entirely.
  - To keep the old look, recreate it as a custom theme with `createTheme({ name: "…", tokens: { … } })` and register it via `<EluanProvider customThemes={[…]} defaultTheme="…">`; `@eluan/theme-generator` can generate the token set from your accent colors.

### Patch Changes

- Updated dependencies [0dd7768]
  - @eluan/tokens@0.2.0

## 0.2.0

### Minor Changes

- 58cbff9: Unify callback, tone, and size vocabularies across components (breaking).

  These conventions are now applied consistently across every component, batched
  into a single release while adoption is zero. Migrate as follows.

  **Callbacks — value-emitting callbacks are now `onValueChange`**

  Every callback that emits a parsed value (rather than a raw DOM event) is now
  named `onValueChange`. Components that expose a native element still forward the
  raw event via `onChange` (`EmailInput`, `PasswordInput` — unchanged).

  | Component                                                              | Old prop   | New prop                                                 |
  | ---------------------------------------------------------------------- | ---------- | -------------------------------------------------------- |
  | `NumberInput`                                                          | `onChange` | `onValueChange`                                          |
  | `DecimalInput` (and `CurrencyInput` / `PercentageInput` / `UnitInput`) | `onChange` | `onValueChange`                                          |
  | `TimeInput`                                                            | `onChange` | `onValueChange`                                          |
  | `DatePicker`                                                           | `onChange` | `onValueChange`                                          |
  | `DateRangePicker`                                                      | `onChange` | `onValueChange`                                          |
  | `DateTimePicker`                                                       | `onChange` | `onValueChange`                                          |
  | `PhoneInput`                                                           | `onChange` | `onValueChange` (`onCountryChange` unchanged)            |
  | `FileInput` (and `ImageInput` / `DocumentInput`)                       | `onChange` | `onValueChange`                                          |
  | `MultiSelect`                                                          | `onChange` | `onValueChange` (also gains uncontrolled `defaultValue`) |
  | `InputOTP`                                                             | `onChange` | `onValueChange` (`onComplete` unchanged)                 |
  | `RichText`                                                             | `onChange` | `onValueChange`                                          |
  | `SearchInput`                                                          | `onChange` | `onValueChange` (`onSearch` / `onClear` unchanged)       |
  | `AutocompleteSearch`                                                   | `onChange` | `onValueChange` (`onSelect` unchanged)                   |
  | `CreditCardNumberInput`                                                | `onChange` | `onValueChange`                                          |
  | `CreditCardExpiryInput`                                                | `onChange` | `onValueChange`                                          |
  | `CreditCardCVVInput`                                                   | `onChange` | `onValueChange`                                          |

  `CreditCardInput`'s composite `onCardChange` report is unchanged. `CheckboxGroup`
  already used `onValueChange`.

  **Tones — intent-based names `informative / positive / caution / destructive`**

  | Component | Old `variant` | New `variant` |
  | --------- | ------------- | ------------- |
  | `Badge`   | `cautionary`  | `caution`     |
  | `Banner`  | `warning`     | `caution`     |
  | `Banner`  | `success`     | `positive`    |
  | `Banner`  | `info`        | `informative` |

  `Banner`'s default `variant` changed from `info` to `informative`. Token names
  (`--cautionary-*`, `--positive-*`, `--informative-*`) are unchanged.

  **Sizes — normalized to the shared `xs / sm / md / lg / xl` scale plus `icon`
  sizes**

  Icon sizes use a single camelCase `icon`-prefixed scheme (`icon`, `iconSm`,
  `iconXs`, `iconInline`), mirroring the unsuffixed base of the text scale.

  | Component                | Old `size`    | New `size`   |
  | ------------------------ | ------------- | ------------ |
  | `Select` (`SelectItem`)  | `compact`     | `sm`         |
  | `Toggle` / `ToggleGroup` | `iconMd`      | `iconSm`     |
  | `Button`                 | `compactIcon` | `iconSm`     |
  | `Button`                 | `xsIcon`      | `iconXs`     |
  | `Button`                 | `inlineIcon`  | `iconInline` |

  `Button`'s `icon` size and all other size values (`default` / `sm` / `lg`, plus
  `Spinner`'s `xl`) are unchanged.

## 0.1.0

### Minor Changes

- f9fd64d: Initial public release of the Eluan design system under the `@eluan` npm scope.

### Patch Changes

- Updated dependencies [f9fd64d]
  - @eluan/tokens@0.1.0

---

_Earlier `1.0.x`–`2.0.0` entries in this file's history were published under the
former `@frolda` scope, before the rebrand to `@eluan`. They belong to a
different, now-unpublished versioning line and have been removed to avoid
confusion — the `@eluan/core` line starts at `0.1.0`._
