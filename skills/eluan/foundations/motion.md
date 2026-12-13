---
name: motion
---

# Motion

## Overview

Quick, quiet, physical: things move the way their material would. Raised controls press in, thumbs and segments bubble inside their wells, floating surfaces arrive from the trigger that called them, sheets slide in from an edge, and flat things (cards, tables, rows) don't move at all.

Components bring their own motion. Don't animate them again:

| Component | What it does |
| --- | --- |
| Button, Toggle, ToggleGroup, Pagination, steppers | press in to `--motion-press-scale` and come back |
| SegmentedControl, Tabs | the selected pill bubbles: it stretches towards the new choice, leading edge first, and lands on a small spring. A resize puts it in place without animating |
| Switch | the thumb lands on a small spring, and stretches `--motion-bubble-stretch` towards its far side while pressed |
| RadioGroup, Checkbox | the dot or tick springs in from `--motion-bubble-mark-scale` and leaves with a quick fade |
| Progress, Video's progress bar | the fill slides to its new value |
| DropdownMenu, Select, Popover, ActionPopover, MultiSelect, date pickers, Menubar, NavigationMenu, HoverCard | pop from the trigger: grow from `--motion-pop-scale`, travel `--motion-shift`, fade; leave faster |
| Tooltip | waits 400ms for the first tip, then moves between triggers at once for 300ms (`skipDelayDuration`) |
| Dialog | rises from the centre while the scrim fades |
| Sheet, NavigationDrawer on phones | slide in from an edge |
| Drawer, NavigationDrawer on desktop | open and close by width, so the content beside them reflows |
| Accordion, Collapsible, TreeView | open in place; the text fades with the height |
| CodeBlock copy, PasswordInput reveal | the icon swaps with a fade and a touch of blur |
| Spinner, Skeleton | loop until the work is done |
| Command, ContextMenu, Table, Card, Calendar, menu-row highlight | nothing, or a fade out. Toast keeps Sonner's motion |

Every one of those reads the tokens below, and so must any motion you write in app code.

## Rules

1. Don't add transitions or animations to Eluan components or to wrappers around them. Their motion is built in.
2. How often a thing is seen decides whether it moves. All day (typing, keyboard navigation, tab content, sort, paging): no animation. Many times a day (hover, menu rows): colour only. Now and then (a panel opening): an entrance. Rarely (first run, empty to first item): a stagger or the long durations.
3. Leaving is faster than arriving. Give an exit the duration one step below its entrance.
4. Never start from nothing. An element enters from `--motion-pop-scale`, never `scale(0)`, and from the side of what called it.
5. Move only `transform` (or `scale` and `translate`) and `opacity`, plus colours. Never animate width, height, top or left; for content that opens in place, use Accordion or Collapsible.
6. Name the properties. Never `transition: all`.
7. Put hover styles behind `@media (hover: hover) and (pointer: fine)`, so a tap on a touch screen doesn't leave them stuck.
8. Never ease in: a slow start reads as lag. `--ease-out` to enter, leave or press; `--ease-in-out` to move something already on screen; `--ease-state` for colour; `--ease-bubble` (a spring, about 9% overshoot) only for something landing inside a well where the overshoot has room; `linear` only for loops and progress.
9. Read the tokens. Never write a duration (`150ms`, `0.3s`) or a curve (`cubic-bezier(…)`, `ease-in-out`). `eluan check` reports both, and `transition: all`.
10. For loading use Spinner or Skeleton. Never autoplay motion the user can't pause.

## Reduced motion

The tokens handle it. Under the OS `prefers-reduced-motion: reduce` setting, or `data-motion="reduced"`, the `--motion-*` amounts go to rest (scales to 1, travel and stretch to 0) and slides and bubbles go instant, while fades and colour changes keep their durations and loops keep running, slower. `data-motion="none"` also takes every `--duration-*` to near zero.

`EluanProvider` sets `data-motion` for you: `defaultMotion` sets the start value, and `motion` and `setMotion` from `useEluanTheme()` read and change it. `"system"` (the default) writes no attribute, so the OS decides; `"reduced"` and `"none"` override it. A user's choice is saved to `localStorage` like the other axes.

Your app has nothing else to do, as long as its own motion takes its durations from `--duration-*` and its distances and scales from `--motion-*`. A literal `translateY(8px)` keeps moving under reduced motion; `var(--motion-shift)` doesn't. Never add a `prefers-reduced-motion` block of your own, and never set `data-motion` yourself.

## Tokens

<!-- tokens:start -->
| Token | Value (default theme) | Use for |
| --- | --- | --- |
| `--duration-xs` | 100ms (none 0.01ms) | Press down, small things leaving |
| `--duration-sm` | 150ms (none 0.01ms) | Hover and colour, press release, tooltips, ticks |
| `--duration-md` | 200ms (none 0.01ms) | Menus, popovers, selects, thumbs and segments |
| `--duration-lg` | 280ms (none 0.01ms) | Dialogs, accordions, list entrances |
| `--duration-xl` | 420ms (none 0.01ms) | Sheets and drawers only |
| `--ease-out` | cubic-bezier(0.23, 1, 0.32, 1) | Entering, leaving, pressing |
| `--ease-in-out` | cubic-bezier(0.77, 0, 0.175, 1) | Moving while on screen |
| `--ease-sheet` | cubic-bezier(0.32, 0.72, 0, 1) | Sheets and drawers |
| `--ease-state` | ease | Colour changes |
| `--ease-bubble` | cubic-bezier(0.34, 1.4, 0.64, 1) | A pill or thumb landing in its well, with one small rebound. A `linear()` spring where supported; this is the fallback |
| `--motion-press-scale` | 0.97 (reduced 1) | How far a raised control gives when pressed |
| `--motion-pop-scale` | 0.96 (reduced 1) | The size a floating surface starts from |
| `--motion-shift` | 4px (reduced 0px) | How far a floating surface travels from its trigger |
| `--motion-stagger` | 40ms (reduced 0ms) | Gap between rows entering in sequence |
| `--motion-stagger-travel` | 8px (reduced 0px) | How far a staggered row rises as it enters |
| `--motion-sheet-travel` | 100% (reduced 0%) | How far a sheet travels: its own size, from the edge |
| `--motion-sheet-start-opacity` | 1 (reduced 0) | A sheet slides at full opacity; 0 makes it fade |
| `--motion-swap-scale` | 0.9 (reduced 1) | The size a swapped icon or label leaves at and arrives from |
| `--motion-swap-blur` | 2px (reduced 0px) | Blur that hides the crossing in a swap |
| `--motion-spin-duration` | 0.8s (reduced 1.6s) | One turn of a spinner, linear |
| `--motion-pulse-duration` | 1.6s | One breath of a skeleton pulse |
| `--motion-blink-duration` | 1s | One blink of a text caret |
| `--motion-bubble-stretch` | 4px (reduced 0px) | How far a switch thumb stretches towards its far side while pressed |
| `--motion-bubble-mark-scale` | 0.5 (reduced 1) | The size a checkbox tick or radio dot springs up from |
| `--motion-slide-duration` | 200ms (reduced 0ms) | A fill, chevron or panel sliding into place |
| `--motion-bubble-lead-duration` | 200ms (reduced 0ms) | A pill's leading edge leaving for the new segment |
| `--motion-bubble-trail-duration` | 420ms (reduced 0ms) | Its trailing edge following, and a switch thumb landing |
| `--motion-collapse-open-duration` | 280ms (reduced 0.01ms) | An accordion or collapsible opening |
| `--motion-collapse-close-duration` | 200ms (reduced 0.01ms) | An accordion or collapsible closing |
<!-- tokens:end -->

The `--motion-*-duration` and `--motion-sheet-*` tokens exist so reduced motion can reach inside a recipe. Read them only when you build the same kind of move.

## Choosing a value

| If you need… | Use |
| --- | --- |
| a hover or selected colour change | `--duration-sm`, `--ease-state` |
| a press | Button or Toggle; they already press |
| an element of your own appearing | opacity and `scale: var(--motion-pop-scale)` or `var(--motion-shift)` of travel, `--duration-md` (`--duration-lg` for something large), `--ease-out` |
| that element leaving | one step shorter: `--duration-sm` (`--duration-md`), `--ease-out` |
| something sliding while on screen | `transform` or `translate`, `--motion-slide-duration`, `--ease-in-out` |
| something landing in a well with a little bounce | `transform` or `translate`, `--motion-bubble-trail-duration`, `--ease-bubble`; leave room for ~9% of the travel past the target |
| rows arriving one after another | `--motion-stagger-travel` and a fade, `--duration-lg`, delay `calc(i * var(--motion-stagger))`, six rows at most |
| a panel from an edge | Sheet |
| content opening in place | Accordion or Collapsible |
| loading feedback | Spinner in place, Skeleton for a layout |

## Dos and don'ts

**Do:** name the properties, read the tokens and gate hover.

```css
.result-row {
  transition: background-color var(--duration-sm) var(--ease-state);
}
@media (hover: hover) and (pointer: fine) {
  .result-row:hover {
    background-color: var(--interactive-bg-hover);
  }
}
```

**Do:** enter from a little smaller and a little lower, and leave faster.

```css
@keyframes banner-in {
  from {
    opacity: 0;
    scale: var(--motion-pop-scale);
    translate: 0 var(--motion-shift);
  }
}
@keyframes banner-out {
  to {
    opacity: 0;
  }
}
.saved-banner {
  animation: banner-in var(--duration-md) var(--ease-out) both;
}
.saved-banner[data-leaving] {
  animation: banner-out var(--duration-sm) var(--ease-out) both;
}
```

**Do:** stagger the first rows of a list that just arrived.

```tsx
{rows.map((row, i) => (
  <li key={row.id} className="arriving-row" style={{ animationDelay: `calc(${Math.min(i, 5)} * var(--motion-stagger))` }}>
    {row.name}
  </li>
))}
```

```css
@keyframes row-in {
  from {
    opacity: 0;
    translate: 0 var(--motion-stagger-travel);
  }
}
.arriving-row {
  animation: row-in var(--duration-lg) var(--ease-out) both;
}
```

**Don't:** animate everything, from nothing, with literal values.

```css
.panel {
  transition: all 0.3s ease-in;
  transform: scale(0);
}
```

## Common agent mistakes

_Filled from evals._
