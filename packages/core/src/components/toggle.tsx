import * as React from "react"
import * as TogglePrimitive from "@radix-ui/react-toggle"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export type ToggleVariant = "default" | "outline"
export type ToggleSize = "default" | "sm" | "iconSm"

export interface ToggleProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>,
    "className" | "style"
  > {
  size?: ToggleSize
  variant?: ToggleVariant
}

// Motion: a toggle presses (motion.press: colour transitions plus a scale to
// --motion-press-scale on :active). Hover is gated behind (hover: hover) and
// (pointer: fine); disabled toggles take no pointer events, so hover can't
// reach them. The on state is an attribute condition and outranks hover.
const styles = stylex.create({
  root: {
    alignItems: "center",
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
      ":disabled": "var(--interactive-bg-disabled)",
    },
    borderColor: "transparent",
    borderRadius: "var(--curves-control)",
    borderStyle: "solid",
    borderWidth: 0,
    display: "inline-flex",
    fontSize: "var(--font-size-sm)",
    fontWeight: 500,
    gap: "var(--spacing-sm)",
    color: {
      default: null,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg)",
      },
      ":disabled": "var(--interactive-fg-disabled)",
    },
    justifyContent: "center",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      pointerEvents: "none",
    },
    "[data-state=on]": {
      backgroundColor: "var(--interactive-bg-selected)",
      color: "var(--interactive-fg-selected)",
    },
  },
  outline: {
    borderColor: "var(--interactive-border-alt)",
    borderWidth: 1,
  },
  sizeDefault: {
    height: "var(--size-lg)",
    minWidth: "var(--size-lg)",
    paddingInline: "var(--spacing-md)",
  },
  sizeSm: {
    fontSize: "var(--font-size-xs)",
    height: "var(--size-sm)",
    minWidth: 0,
    paddingInline: "var(--spacing-xs)",
  },
  sizeIconSm: {
    height: "var(--size-md)",
    padding: 0,
    width: "var(--size-md)",
  },
})

const variantStyles = {
  default: null,
  outline: styles.outline,
} satisfies Record<ToggleVariant, stylex.StyleXStyles | null>

const sizeStyles = {
  default: styles.sizeDefault,
  sm: styles.sizeSm,
  iconSm: styles.sizeIconSm,
} satisfies Record<ToggleSize, stylex.StyleXStyles>

const Toggle = React.forwardRef<
  React.ElementRef<typeof TogglePrimitive.Root>,
  ToggleProps
>(({ variant = "default", size = "default", ...props }, ref) => (
  <TogglePrimitive.Root
    ref={ref}
    {...props}
    {...stylex.props(styles.root, motion.press, variantStyles[variant], sizeStyles[size])}
  />
))

Toggle.displayName = TogglePrimitive.Root.displayName

export { Toggle }
