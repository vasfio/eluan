import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export type SliderProps = Omit<
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>,
  "className" | "style"
>

// Motion: the range and the thumb's position never transition: Radix places
// them with inline styles on every pointer move, and they must track the
// pointer exactly. The thumb itself changes colour with motion.state (no
// transform or position is in that recipe).
const styles = stylex.create({
  root: {
    alignItems: "center",
    display: "flex",
    position: "relative",
    touchAction: "none",
    userSelect: "none",
    width: "100%",
  },
  track: {
    backgroundColor: "var(--control-well-bg)",
    boxShadow: "var(--control-well-shadow)",
    borderRadius: "var(--radius-radius-full)",
    flexGrow: 1,
    height: "calc(var(--spacing-xs) + var(--spacing-xxs))",
    overflow: "hidden",
    position: "relative",
    width: "100%",
  },
  range: {
    backgroundColor: "var(--interactive-bg-selected)",
    height: "100%",
    position: "absolute",
    "[data-disabled]": {
      backgroundColor: "var(--interactive-fg-disabled)",
    },
  },
  thumb: {
    /* A raised round knob; the elevation token draws its edge. */
    backgroundColor: "var(--control-thumb-bg)",
    borderRadius: "var(--control-radius)",
    borderWidth: 0,
    boxShadow: "var(--control-thumb-shadow)",
    display: "block",
    height: "var(--size-xs)",
    width: "var(--size-xs)",
    ":focus-visible": {
      outlineColor: "var(--focus-ring)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    "[data-disabled]": {
      backgroundColor: "var(--interactive-bg-disabled)",
      boxShadow: "none",
      pointerEvents: "none",
    },
  },
})

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({ value, defaultValue, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    value={value}
    defaultValue={defaultValue}
    {...props}
    {...stylex.props(styles.root)}
  >
    <SliderPrimitive.Track {...stylex.props(styles.track)}>
      <SliderPrimitive.Range {...stylex.props(styles.range)} />
    </SliderPrimitive.Track>
    {(Array.isArray(value) ? value : defaultValue ?? [0]).map((_, i) => (
      <SliderPrimitive.Thumb key={i} {...stylex.props(styles.thumb, motion.state)} />
    ))}
  </SliderPrimitive.Root>
))
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
