---
"@eluan/core": minor
"@eluan/tokens": minor
---

Inputs and overlays: proportionate card and dialog type, visible card elevation, UI text in popovers, tighter command and multi-select rows, a subtle segmented control and a new slider.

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
