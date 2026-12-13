import * as React from "react"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export type RadioGroupProps = Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>,
  "className" | "style"
>

export type RadioGroupItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>,
  "className" | "style"
>

const styles = stylex.create({
  root: {
    display: "grid",
    gap: "var(--spacing-sm)",
    "[aria-orientation=horizontal]": {
      display: "flex",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: "var(--spacing-lg)",
    },
  },
  // Motion: the ring changes colour with motion.state; the dot springs in with
  // motion.bubbleMark (fades in, and scales up from --motion-bubble-mark-scale
  // on --ease-bubble; leaves with a quick fade). Hover is gated behind
  // (hover: hover) and (pointer: fine);
  // :disabled repeats the media key so a hovered disabled item keeps its
  // disabled fill (see motion-shared.ts, rule 4). The checked fill is an
  // attribute condition, which outranks both.
  item: {
    aspectRatio: "1 / 1",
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
    borderColor: "var(--interactive-border-alt)",
    borderRadius: "var(--radius-radius-full)",
    borderStyle: "solid",
    borderWidth: 1,
    boxSizing: "border-box",
    flexShrink: 0,
    height: "var(--size-xxs)",
    width: "var(--size-xxs)",
    ":focus": {
      outlineStyle: "none",
    },
    ":focus-visible": {
      outlineColor: "var(--focus-ring)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      color: "var(--interactive-fg-disabled)",
      cursor: "not-allowed",
    },
    "[data-state=checked]": {
      backgroundColor: "var(--interactive-bg-selected)",
      borderColor: "var(--interactive-bg-selected)",
    },
  },
  indicator: {
    alignItems: "center",
    display: "flex",
    height: "100%",
    justifyContent: "center",
    width: "100%",
  },
  dot: {
    backgroundColor: "var(--interactive-bg)",
    borderRadius: "var(--radius-radius-full)",
    // Sized proportionally to the ring (--size-xxs) so it stays balanced
    // across compact/standard/wide. The old additive spacing math collapsed
    // to ~2px in compact where --spacing-xxs is 0.
    height: "calc(var(--size-xxs) * 0.5)",
    width: "calc(var(--size-xxs) * 0.5)",
  },
})

const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  RadioGroupProps
>((props, ref) => (
  <RadioGroupPrimitive.Root ref={ref} {...props} {...stylex.props(styles.root)} />
))
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName

const RadioGroupItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  RadioGroupItemProps
>((props, ref) => (
  <RadioGroupPrimitive.Item ref={ref} {...props} {...stylex.props(styles.item, motion.state)}>
    <RadioGroupPrimitive.Indicator forceMount {...stylex.props(styles.indicator, motion.bubbleMark)}>
      <div {...stylex.props(styles.dot)} />
    </RadioGroupPrimitive.Indicator>
  </RadioGroupPrimitive.Item>
))
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName

export { RadioGroup, RadioGroupItem }
