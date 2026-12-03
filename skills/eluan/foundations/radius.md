---
name: radius
---

# Radius

## Overview

Two roles carry almost every corner:

- **Controls are capsules.** Buttons, inputs, selects, segmented controls, navigation items, chips and switches all take `--control-radius`, fully round, in every corner style. A control is recognised by its shape.
- **Surfaces take `--surface-radius`.** Cards, tables, dialogs and panels. This is what the `data-curves` axis sets: `sharp`, `slight` or `sweeping` (the default). It also steps down in compact density and up in wide, so a tight layout doesn't carry big soft corners.

The `--curves-*` scale is for the small parts inside those two: a checkbox corner, a menu item, a tag in a table cell, a focus outline. See [theming.md](./theming.md) for the axis and [look.md](./look.md) for the roles.

## Rules

1. A control you build takes `--control-radius`; one that grows past a single line (a textarea, a tall dropzone) takes `--control-radius-multiline`, so it doesn't turn into an ellipse.
2. A surface you build takes `--surface-radius`.
3. Use `--curves-*` only for small inner parts. Never write a radius in px, rem or %.
4. To make surfaces rounder or sharper everywhere, change `defaultCurves` on `EluanProvider`. Never override `--surface-radius` or `--curves-*`, and never try to square off controls: the corner style doesn't touch them.
5. Nest smaller inside larger: an element inside a card uses `--curves-md` or smaller.
6. Use `--radius-radius-full` only for circles (avatars, status dots). For a pill-shaped control use `--control-radius`.
7. Don't restyle a component's corners. Components already use the right role.

## Tokens

<!-- tokens:start -->
| Token | Value (default theme) | Use for |
| --- | --- | --- |
| `--control-radius` | `--radius-radius-full`: a capsule in every corner style | Every control: buttons, inputs, selects, chips, nav items |
| `--control-radius-multiline` | half of `--size-lg`: the capsule's corner at one line's height | A control taller than one line: textarea, dropzone |
| `--surface-radius` | 20px (sharp 6px, slight 12px; compact 16px, wide 24px) | Cards, tables, dialogs, panels |
| `--curves-xxs` | 2px (sharp 1px, slight 1px) | Corner radius |
| `--curves-xs` | 4px (sharp 2px, slight 2px) | Corner radius |
| `--curves-sm` | 8px (sharp 2px, slight 4px) | Corner radius |
| `--curves-md` | 12px (sharp 4px, slight 6px) | Corner radius |
| `--curves-lg` | 16px (sharp 6px, slight 10px) | Corner radius |
| `--curves-xl` | 24px (sharp 8px, slight 14px) | Corner radius |
| `--radius-radius-full` | 999px | Pills and circles only |
<!-- tokens:end -->

## Choosing a value

| If you need… | Use |
| --- | --- |
| a card, panel or table container you compose | `--surface-radius`, as Card and Dialog use |
| a button-like or input-like element | `--control-radius` |
| a multi-line field or a tall drop target | `--control-radius-multiline` |
| a menu item, or an image inside a card | `--curves-md` |
| a small inner element (tag, inline code, checkbox) | `--curves-sm` |
| a circle | `--radius-radius-full` |
| sharper surfaces everywhere | `defaultCurves="slight"` or `"sharp"` |

## Dos and don'ts

**Do:** use the role's token and nest down a step.

```tsx
<div style={{ borderRadius: "var(--surface-radius)", padding: "var(--spacing-xl)" }}>
  <img src="/cover.png" alt="" style={{ borderRadius: "var(--curves-md)", width: "100%" }} />
</div>
```

**Don't:** hardcode a radius or override the axis.

```tsx
<div style={{ borderRadius: 12, "--surface-radius": "20px" } as React.CSSProperties} />
```

## Common agent mistakes

_Filled from evals._
