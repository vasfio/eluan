---
name: radius
---

# Radius

## Overview

Every corner comes from the curves scale, in three parts:

- **`--curves-xxs` … `--curves-xl`** for small parts: a checkbox corner, a menu item, a tag in a table cell, a focus outline.
- **`--curves-container`** for cards, tables, dialogs and panels. The `data-curves` axis sets it (`sharp`, `slight` or `sweeping`, the default), and it also steps down in compact density and up in wide, so a tight layout doesn't carry big soft corners.
- **`--curves-control`** for buttons, inputs, selects, segmented controls, navigation items, chips and switches. It is a capsule, fully round, in every corner style: a control is recognised by its shape.

See [theming.md](./theming.md) for the axis and [look.md](./look.md) for what controls and containers look like.

## Rules

1. A control you build takes `--curves-control`; one that grows past a single line (a textarea, a tall dropzone) takes `--curves-control-multiline`, so it doesn't turn into an ellipse.
2. A card, table, dialog or panel you build takes `--curves-container`.
3. Use `--curves-*` only for small inner parts. Never write a radius in px, rem or %.
4. To make containers rounder or sharper everywhere, change `defaultCurves` on `EluanProvider`. Never override `--curves-container` or `--curves-*`, and never try to square off controls: the corner style doesn't touch them.
5. Nest smaller inside larger: an element inside a card uses `--curves-md` or smaller.
6. Use `--radius-radius-full` only for circles (avatars, status dots). For a pill-shaped control use `--curves-control`.
7. Don't restyle a component's corners. Components already use the right part of the scale.

## Tokens

<!-- tokens:start -->
| Token | Value (default theme) | Use for |
| --- | --- | --- |
| `--curves-xxs` | 2px (sharp 1px, slight 1px) | Corner radius |
| `--curves-xs` | 4px (sharp 2px, slight 2px) | Corner radius |
| `--curves-sm` | 8px (sharp 2px, slight 4px) | Corner radius |
| `--curves-md` | 12px (sharp 4px, slight 6px) | Corner radius |
| `--curves-lg` | 16px (sharp 6px, slight 10px) | Corner radius |
| `--curves-xl` | 24px (sharp 8px, slight 14px) | Corner radius |
| `--curves-container` | 20px (sharp 6px, slight 12px; compact 16px, wide 24px) | Cards, tables, dialogs, panels |
| `--curves-control` | `--radius-radius-full`: a capsule in every corner style | Every control: buttons, inputs, selects, chips, nav items |
| `--curves-control-multiline` | half of `--size-lg`: the capsule's corner at one line's height | A control taller than one line: textarea, dropzone |
| `--radius-radius-full` | 999px | Pills and circles only |
<!-- tokens:end -->

## Choosing a value

| If you need… | Use |
| --- | --- |
| a card, panel or table container you compose | `--curves-container`, as Card and Dialog use |
| a button-like or input-like element | `--curves-control` |
| a multi-line field or a tall drop target | `--curves-control-multiline` |
| a menu item, or an image inside a card | `--curves-md` |
| a small inner element (tag, inline code, checkbox) | `--curves-sm` |
| a circle | `--radius-radius-full` |
| sharper containers everywhere | `defaultCurves="slight"` or `"sharp"` |

## Dos and don'ts

**Do:** use the right part of the curves scale and nest down a step.

```tsx
<div style={{ borderRadius: "var(--curves-container)", padding: "var(--spacing-xl)" }}>
  <img src="/cover.png" alt="" style={{ borderRadius: "var(--curves-md)", width: "100%" }} />
</div>
```

**Don't:** hardcode a radius or override the axis.

```tsx
<div style={{ borderRadius: 12, "--curves-container": "20px" } as React.CSSProperties} />
```

## Common agent mistakes

_Filled from evals._
