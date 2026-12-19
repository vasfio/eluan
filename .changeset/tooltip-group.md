---
"@eluan/core": minor
---

**New: `TooltipGroup` and `TooltipGroupItem`**, exported next to `Tooltip` from `@eluan/core`.

Wrap a row (or rail) of icon buttons in `TooltipGroup` and each trigger in `TooltipGroupItem label="…"`: they share one tooltip that travels and resizes between triggers instead of closing and reopening, while the label cross-fades. The first tip waits 400ms and pops like a Tooltip (keyboard focus opens at once); leaving the group or pressing Escape closes it with the normal exit. It needs no `TooltipProvider`, is inverse like every tooltip (`--container-bg-inverse`, `--container-fg-inverse`), and its travel is timed by the shared motion tokens (`--motion-bubble-lead-duration`, `--motion-bubble-trail-duration`, `--ease-out`, `--ease-bubble`), so reduced motion makes it jump and `data-motion="none"` stills it. Props: `side`, `sideOffset`, `delayDuration`, `skipDelayDuration`, `closeDelay`, `container`.

The prototype (`tooltip-group.prototype.tsx`, Storybook "Prototypes/TooltipGroup") is gone; its stories are now under Components/Tooltip.
