---
name: Slider
use_when: The user sets a value or a range on a bounded scale where the position matters more than the exact number, such as volume, opacity or a price range.
instead_of: NumberInput or DecimalInput when the exact value matters; SegmentedControl or RadioGroup for a few named steps; Progress to show progress.
source: packages/core/src/components/slider.tsx
---

# Slider

## 1. Overview

Slider lets the user set a number, or a range with two thumbs, by dragging along a track or using the arrow keys. It wraps Radix Slider and renders the track, the filled range and one thumb per value for you. The track is a sunken well; the filled range is a raised chip that runs to the thumb, and the thumb is the chip's rounded end, marked by a grip line. With `showValue` it prints each value in a badge under its thumb and the minimum and maximum at the ends. It renders no label.

## 2. When to use

- A value on a bounded scale where position is the point: volume, opacity, zoom, brightness.
- A range with two thumbs: a price filter, a minimum and maximum size.
- A setting the user adjusts while watching the result update.

### When not to use

- An exact number the user knows (quantity, age, amount) → use [NumberInput](./number-input.md) or [DecimalInput](./decimal-input.md).
- A few named steps (Low, Medium, High) → use [SegmentedControl](./segmented-control.md) or [RadioGroup](./radio-group.md).
- Showing how far a task has got → use [Progress](./progress.md). Slider is an input.
- Turning something on or off → use [Switch](./switch.md).

## 3. Anatomy

1. **Root**: a full-width column that holds the well and, with `showValue`, the bounds row.
2. **Well**: the track, a capsule in `--interactive-bg-well` with the `--elevation-well` inset and 3px padding: the same well as SegmentedControl's track.
3. **Range**: a raised chip on `--interactive-bg-raised` with `--elevation-control` and `--curves-control` corners. It runs from the start of the well to the far edge of the thumb (with two thumbs, from the first thumb's near edge to the second's far edge), so it covers the thumb at every value.
4. **Thumb**: one per value, a `--size-md` square (`--size-sm` at `size="sm"`) with capsule corners: the rounded end of the range. A short vertical grip line marks its middle. Each thumb is the focusable `slider` element.
5. **Value badge** (`showValue`): under each thumb, the value in `--font-size-xs` tabular figures on an inverse note (`--container-bg-inverse`, `--container-fg-inverse`), moving with the thumb.
6. **Bounds** (`showValue`): the minimum and maximum under the ends of the well, in `--font-size-xs` muted tabular figures, on the same line as the badges.

Slider renders one thumb per entry in `value` (when it's an array), else per entry in `defaultValue`, else one thumb. Compose the label yourself; use `showValue` for the value readout, or compose your own.

## 4. Variants

Slider has no variants. `showValue` adds the value badges and the bounds row.

## 5. Sizes

| Size | Use in |
| --- | --- |
| `default` | Forms, settings and panels: a `--size-md` thumb in a well 6px taller, the same height as a SegmentedControl. |
| `sm` | Dense layouts and toolbars: a `--size-sm` thumb. |

It fills its container's width; the sizes come from `--size-*`, so they follow density. Set width on a wrapper.

## 6. States

| State | Looks like | Notes |
| --- | --- | --- |
| Default | Sunken well, raised range chip ending in the thumb, grip line in `--interactive-border-alt` | The thumb is a capsule end in every corner style. Grab cursor. |
| Hover | The grip line darkens to `--interactive-fg-alt` | With a mouse or trackpad only. Grabbing cursor while pressed. |
| Focus | 2px outline in `--interactive-border-focus` around the focused thumb; its grip darkens | Never remove or restyle the focus ring. |
| Disabled | The whole slider at 50% opacity, as a disabled Button; not-allowed cursor | Set `disabled`. Thumbs get `data-disabled`, not the native attribute, and leave the Tab order. |

## 7. Content guidelines

- Put a visible label above the slider that names the setting: "Volume", "Price".
- Show the current value, formatted the way users think of it: "60%", "$40 – $120", "1.5×". `showValue` with `formatValue` prints it under the thumb; or show it as text next to the label.
- Show the minimum and maximum under the ends when the scale isn't obvious. `showValue` does this.

| Do | Don't |
| --- | --- |
| Volume · 60% | Slider |
| Price · $40 – $120 | Range: 40,120 |

<!-- REVIEW: content guidance drafted; stories and docs show sliders with no label or readout. -->

## 8. Rules

1. Pass values as arrays, one entry per thumb: `defaultValue={[50]}`, `value={[20, 80]}`.
2. When controlled, update `value` from `onValueChange`. Run expensive work (saving, fetching) in `onValueCommit`, which fires once the user lets go.
3. Set `min`, `max` and `step` explicitly. They default to 0, 100 and 1.
4. Always show a visible label and the current value; Slider renders no label, and screen readers get no name from it (see Accessibility). Use `showValue` (and `formatValue` for a unit) or your own text for the value.
5. Keep `orientation="horizontal"`. Eluan's well, range and badges are laid out horizontally only.
6. Use `name` to submit with a native form. Radix adds a hidden input per thumb and appends `[]` to the name for ranges.
7. Never pass `className` or `style`; they're dropped. Set width on a wrapper.

## 9. Dos and don'ts

**Do:** label the slider and show its value.

```tsx
<div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-sm)" }}>
  <div style={{ display: "flex", justifyContent: "space-between" }}>
    <Typography variant="label" weight="medium">Volume</Typography>
    <Typography variant="label" tone="muted">{volume[0]}%</Typography>
  </div>
  <Slider value={volume} onValueChange={setVolume} max={100} step={5} />
</div>
```

**Don't:** drop a bare slider with no label, value or array.

```tsx
<Slider value={volume} onChange={setVolume} />
```

**Do:** save once the user lets go.

```tsx
<Slider defaultValue={[70]} onValueCommit={([next]) => saveBrightness(next)} />
```

**Don't:** save on every move.

```tsx
<Slider defaultValue={[70]} onValueChange={([next]) => saveBrightness(next)} />
```

## 10. Accessibility

- Role: each thumb is a `slider` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-orientation`.
- Label: Slider passes `aria-label` and `aria-labelledby` to its root, which has no role, not to the thumbs it renders, and you can't pass props to the thumbs. A single-thumb Slider therefore has no accessible name; a two-thumb Slider's thumbs are named "Minimum" and "Maximum" by Radix. Screen readers announce the bare number, with no unit. Show a visible label and the value with its unit as text next to it. <!-- REVIEW: API gap found while writing, not in the fix plan; the thumb needs aria-label / aria-valuetext pass-through. -->
- Keyboard: arrow keys move the focused thumb by `step`; Shift with an arrow, PageUp and PageDown move by 10 steps; Home and End jump to `min` and `max`. Tab moves between thumbs.
- Focus: every enabled thumb is in the Tab order; disabled thumbs aren't.
- Contrast: handled by the theme. Don't override colours.

## 11. Behaviour

- Responsive: fills its container's width.
- Pointer: clicking the track moves the nearest thumb there. Touch dragging doesn't scroll the page (`touch-action: none`).
- Ranges: with two thumbs the range chip spans both thumbs. Use `minStepsBetweenThumbs` to keep them apart.
- Right to left: in `dir="rtl"` or `inverted`, the range runs from the right and the bounds row swaps ends.
- Overflow and truncation: value badges don't wrap. At the very ends a badge can sit over the minimum or maximum; it has its own fill, so it stays legible.
- Motion: the grip's colour transitions with `motion.state`. The range and the thumb don't animate between positions; they track the pointer exactly. Don't add motion.

## 12. API

<!-- api:start -->
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number[]` | | Controlled values, one per thumb. Also sets the thumb count. |
| `defaultValue` | `number[]` | one thumb at `min` | Initial values when uncontrolled; sets the thumb count. |
| `onValueChange` | `(value: number[]) => void` | | Called on every change while dragging or pressing keys. |
| `onValueCommit` | `(value: number[]) => void` | | Called once when the user releases the thumb or finishes a key press. |
| `min` | `number` | `0` | Lowest value. |
| `max` | `number` | `100` | Highest value. |
| `step` | `number` | `1` | Increment for dragging and arrow keys. |
| `minStepsBetweenThumbs` | `number` | `0` | Minimum gap between thumbs, in steps. |
| `disabled` | `boolean` | `false` | Disables every thumb. |
| `name` | `string` | | Submits each value through a hidden input. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Keep horizontal; Eluan's styles don't support vertical. |
| `inverted` | `boolean` | `false` | Reverses the direction of the track. |
| `size` | `"default" \| "sm"` | `"default"` | Height of the track: `"sm"` for dense layouts. |
| `showValue` | `boolean` | `false` | Shows each thumb's value in a small inverse badge under it, and the minimum and maximum at the ends of the track. Both are hidden from assistive technology: each thumb already announces its value. |
| `formatValue` | `(value: number) => string` | locale number format | Formats the values `showValue` prints. Defaults to the locale's number format. |
| `...props` | Radix `Slider.Root` props without `className`, `style` | | `dir`, `form`. Land on the root element, not the thumbs. |
<!-- api:end -->

`className` and `style` are omitted; Eluan components are styling-closed.

## 13. Examples

```tsx
import { useState } from "react";
import { Slider, Typography } from "@eluan/core";

export function PriceFilter({ onApply }: { onApply: (range: number[]) => void }) {
  const [price, setPrice] = useState([40, 120]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-sm)" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="label" weight="medium">
          Price
        </Typography>
        <Typography variant="label" tone="muted">
          ${price[0]} – ${price[1]}
        </Typography>
      </div>
      <Slider
        min={0}
        max={200}
        step={10}
        minStepsBetweenThumbs={1}
        value={price}
        onValueChange={setPrice}
        onValueCommit={onApply}
        showValue
        formatValue={(value) => `$${value}`}
      />
    </div>
  );
}
```

## 14. Related components

- [NumberInput](./number-input.md): exact whole numbers.
- [DecimalInput](./decimal-input.md): exact decimal numbers and amounts.
- [SegmentedControl](./segmented-control.md): a few named steps.
- [Progress](./progress.md): shows progress; not an input.
- [Label](./form-label.md): `Label` for the visible label above a Slider.
- See [forms](../patterns/forms.md) for choosing an input.

## 15. Common agent mistakes

_Filled from evals._
