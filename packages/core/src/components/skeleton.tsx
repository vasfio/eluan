import * as React from "react"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export interface SkeletonProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style"> {
  /** Width of the placeholder. Numbers are treated as pixels. Defaults to `100%`. */
  width?: number | string
  /** Height of the placeholder. Numbers are treated as pixels. Defaults to `var(--size-xxs)`. */
  height?: number | string
  /** Border radius override, e.g. `var(--radius-radius-full)` for a circle. */
  radius?: string
}

function Skeleton({
  width = "100%",
  height = "var(--size-xxs)",
  radius,
  ...props
}: SkeletonProps) {
  return (
    <div
      {...props}
      {...stylex.props(
        styles.root,
        motion.pulse,
        dynamicStyles.size(width, height),
        radius != null && dynamicStyles.radius(radius)
      )}
    />
  )
}

// Motion: the placeholder breathes with motion.pulse, which keeps running
// under reduced motion (a skeleton that stops reads as broken).
const styles = stylex.create({
  root: {
    backgroundColor: "var(--container-bg-alt)",
    borderRadius: "var(--curves-md)",
    flexShrink: 0,
  },
})

const dynamicStyles = stylex.create({
  size: (width: number | string, height: number | string) => ({
    height,
    width,
  }),
  radius: (radius: string) => ({
    borderRadius: radius,
  }),
})

export { Skeleton }
