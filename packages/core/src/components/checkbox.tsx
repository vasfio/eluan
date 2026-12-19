import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import * as stylex from "@stylexjs/stylex"
import { Check } from "lucide-react"

import { motion } from "./motion-shared"

export type CheckboxProps = Omit<
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
  "className" | "style"
>

const styles = stylex.create({
  // Motion: the box changes colour with motion.state; the tick springs in with
  // motion.bubbleMark (fades in, and scales up from --motion-bubble-mark-scale
  // on --ease-bubble; leaves with a quick fade). Hover is gated behind
  // (hover: hover) and (pointer: fine);
  // :disabled repeats the media key so a hovered disabled box keeps its
  // disabled colours (see motion-shared.ts, rule 4). The checked fill is an
  // attribute condition, which outranks both.
  root: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
      ":disabled": {
        default: "var(--interactive-bg-disabled)",
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-disabled)",
      },
    },
    borderColor: {
      default: "var(--interactive-border-alt)",
      ":disabled": "var(--interactive-border-disabled)",
    },
    borderRadius: "var(--curves-xs)",
    borderStyle: "solid",
    borderWidth: 1,
    boxSizing: "border-box",
    color: {
      default: null,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg-alt)",
      },
    },
    flexShrink: 0,
    height: "var(--size-xxs)",
    minWidth: "var(--size-xxs)",
    position: "relative",
    width: "var(--size-xxs)",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      cursor: "not-allowed",
    },
    "[data-state=checked]": {
      backgroundColor: "var(--interactive-bg-active)",
      borderColor: "var(--interactive-bg-active)",
      color: "var(--interactive-fg-active)",
    },
  },
  indicator: {
    alignItems: "center",
    color: "currentColor",
    display: "flex",
    height: "100%",
    justifyContent: "center",
    width: "100%",
  },
  icon: {
    height: "var(--spacing-md)",
    position: "absolute",
    width: "var(--spacing-md)",
  },
})

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>((props, ref) => (
  <CheckboxPrimitive.Root ref={ref} {...props} {...stylex.props(styles.root, motion.state)}>
    <CheckboxPrimitive.Indicator forceMount {...stylex.props(styles.indicator, motion.bubbleMark)}>
      <Check aria-hidden="true" {...stylex.props(styles.icon)} strokeWidth={3} />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
