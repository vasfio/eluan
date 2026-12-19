import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export type SwitchProps = Omit<
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>,
  "className" | "style"
>

// Motion: the track changes colour with motion.state; the thumb lands on a
// spring with motion.bubble (--motion-bubble-trail-duration, --ease-bubble).
// While the switch is pressed (motion.bubblePress on the root) the thumb
// stretches by --eluan-bubble-stretch towards the side it is about to move
// to: to the right from unchecked (it grows from its left edge), to the left
// from checked (`translate` pulls it back by the same amount, so its right
// edge stays put). Reduced motion makes the stretch 0 and the travel instant.
//
// The spring overshoots its target by ~9.4% of the travel, towards the wall
// it lands against: 0.8px compact, 1.3px standard, 1.8px wide, all inside
// the 2px of padding around the thumb.
const styles = stylex.create({
  root: {
    alignItems: "center",
    borderWidth: 0,
    // A sunken track. The padding is the gap around the thumb.
    boxShadow: "var(--elevation-well)",
    padding: 2,
    cursor: "pointer",
    display: "inline-flex",
    flexShrink: 0,
    height: "var(--size-xs)",
    borderRadius: "var(--radius-radius-full)",
    width: "var(--size-lg)",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      backgroundColor: "var(--interactive-bg-disabled)",
      boxShadow: "none",
      color: "var(--interactive-fg-disabled)",
      cursor: "not-allowed",
    },
    "[data-state=checked]": {
      backgroundColor: "var(--interactive-bg-active)",
    },
    "[data-state=unchecked]": {
      backgroundColor: "var(--interactive-bg-well)",
    },
  },
  thumb: {
    backgroundColor: "var(--interactive-bg-thumb)",
    boxShadow: "var(--elevation-thumb)",
    borderRadius: "var(--radius-radius-full)",
    display: "block",
    height: "var(--size-xxs)",
    pointerEvents: "none",
    width: "calc(var(--size-xxs) * 1.3 + var(--eluan-bubble-stretch, 0px))",
    "[data-state=checked]": {
      transform:
        "translateX(calc(var(--size-lg) - (var(--size-xxs) * 1.3) - 4px))",
      translate: "calc(var(--eluan-bubble-stretch, 0px) * -1) 0px",
    },
    "[data-state=unchecked]": {
      transform: "translateX(0)",
      translate: "0px 0px",
    },
  },
})

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  SwitchProps
>((props, ref) => (
  <SwitchPrimitives.Root
    ref={ref}
    {...props}
    {...stylex.props(styles.root, motion.state, motion.bubblePress)}
  >
    <SwitchPrimitives.Thumb {...stylex.props(styles.thumb, motion.bubble)} />
  </SwitchPrimitives.Root>
))
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }
