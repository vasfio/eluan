---
"@eluan/core": minor
---

Navigation and wayfinding: quieter nav items, a compact Tabs, a monochrome Stepper, and a collapsed NavigationDrawer that keeps its brand and section breaks.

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
