import * as React from "react"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export type CardElevation = "auto" | "none" | "sm" | "md" | "lg"

export interface CardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style"> {
  /** Makes the card interactive — adds hover elevation + cursor pointer */
  clickable?: boolean
  /**
   * How the card separates from the page. `"auto"` (the default) is the
   * look's flat surface: the surface fill and a hairline, no shadow.
   * `"sm"`, `"md"` and `"lg"` raise it to elevation levels 1 to 3; `"none"`
   * is an outline with a firmer border, for a drop zone or a placeholder.
   */
  elevation?: CardElevation
}

export type CardSectionProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "className" | "style"
>

const styles = stylex.create({
  root: {
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--interactive-border-alt)",
    borderRadius: "var(--surface-radius)",
    borderStyle: "solid",
    borderWidth: 1,
    boxShadow: "var(--eluan-card-shadow)",
    color: "var(--container-fg)",
  },
  // The elevation tokens draw the card's edge as a hairline ring, so a raised
  // card drops its border colour (the width stays, to hold the layout).
  raised: {
    borderColor: "transparent",
  },
  // A card is a flat surface: the surface fill and a hairline, no shadow.
  // Each elevation names its resting shadow in --eluan-card-shadow; `root`
  // draws it, so `clickable` can add hover and pressed shadows without
  // overriding the resting one.
  elevationAuto: {
    "--eluan-card-shadow": "var(--surface-shadow)",
    backgroundColor: "var(--surface-bg)",
    borderColor: "var(--surface-border)",
  },
  elevationNone: {
    "--eluan-card-shadow": "none",
  },
  elevationSm: {
    "--eluan-card-shadow": "var(--elevation-1)",
  },
  elevationMd: {
    "--eluan-card-shadow": "var(--elevation-2)",
  },
  elevationLg: {
    "--eluan-card-shadow": "var(--elevation-3)",
  },
  // A clickable card presses (motion.press). Its shadow rises on a (gated)
  // hover and settles while pressed; a static card never moves.
  clickable: {
    boxShadow: {
      default: "var(--eluan-card-shadow)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--elevation-3)",
      },
      ":active": {
        default: "var(--elevation-2)",
        "@media (hover: hover) and (pointer: fine)": "var(--elevation-2)",
      },
    },
    cursor: "pointer",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "calc(var(--spacing-xs) + var(--spacing-xxs))",
    padding: "var(--spacing-2xl)",
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "var(--font-size-xl)",
    fontWeight: 600,
    letterSpacing: "var(--letter-spacing-xl)",
    lineHeight: "var(--line-height-xl)",
  },
  description: {
    color: "var(--interactive-fg-alt)",
    fontSize: "var(--font-size-sm)",
    letterSpacing: "var(--letter-spacing-sm)",
    lineHeight: "var(--line-height-sm)",
  },
  content: {
    paddingBlockEnd: "var(--spacing-2xl)",
    paddingInline: "var(--spacing-2xl)",
  },
  footer: {
    alignItems: "center",
    display: "flex",
    paddingBlockEnd: "var(--spacing-2xl)",
    paddingInline: "var(--spacing-2xl)",
  },
})

const elevationStyles = {
  auto: styles.elevationAuto,
  none: styles.elevationNone,
  sm: styles.elevationSm,
  md: styles.elevationMd,
  lg: styles.elevationLg,
  // `unknown`: StyleX's types don't accept a style that only sets a custom
  // property as `StyleXStyles`, though `stylex.props` applies it fine.
} satisfies Record<CardElevation, unknown>

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ clickable = false, elevation = "auto", ...props }, ref) => (
    <div
      ref={ref}
      {...props}
      {...stylex.props(
        styles.root,
        elevation !== "none" && elevation !== "auto" && styles.raised,
        elevationStyles[elevation],
        clickable && styles.clickable,
        clickable && motion.press
      )}
    />
  )
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<HTMLDivElement, CardSectionProps>(
  (props, ref) => <div ref={ref} {...props} {...stylex.props(styles.header)} />
)
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<HTMLDivElement, CardSectionProps>(
  (props, ref) => <div ref={ref} {...props} {...stylex.props(styles.title)} />
)
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<HTMLDivElement, CardSectionProps>(
  (props, ref) => <div ref={ref} {...props} {...stylex.props(styles.description)} />
)
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<HTMLDivElement, CardSectionProps>(
  (props, ref) => <div ref={ref} {...props} {...stylex.props(styles.content)} />
)
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<HTMLDivElement, CardSectionProps>(
  (props, ref) => <div ref={ref} {...props} {...stylex.props(styles.footer)} />
)
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
