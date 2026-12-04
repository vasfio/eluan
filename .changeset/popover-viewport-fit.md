---
"@eluan/core": patch
---

PopoverContent keeps 8px from the viewport edges by default (`collisionPadding={8}`, as HoverCard already does) and is never taller than the room Radix measures between the trigger and the viewport edge, scrolling past it. DatePicker, DateRangePicker and DateTimePicker popovers no longer sit flush against or run past the edge of the viewport.
