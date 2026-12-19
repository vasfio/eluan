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
   * `"sm"`, `"md"` and `"lg"` raise it with a soft shadow that grows at each
   * step (`--elevation-card-sm/md/lg`); `"none"` is an outline with a firmer
   * border, for a drop zone or a placeholder.
   */
  elevation?: CardElevation
}

export type CardSectionProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "className" | "style"
>

const styles = stylex.create({
  // Card text is UI text: the scale's base step, not the page's inherited
  // (fluid, reading-sized) body text, so a card reads the same anywhere.
  root: {
    backgroundColor: "var(--container-bg)",
    fontSize: "var(--font-size-base)",
    letterSpacing: "var(--letter-spacing-base)",
    lineHeight: "var(--line-height-base)",
    borderColor: "var(--interactive-border-alt)",
    borderRadius: "var(--curves-container)",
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
    "--eluan-card-shadow": "none",
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border)",
  },
  elevationNone: {
    "--eluan-card-shadow": "none",
  },
  // Each raised level is its own card token (--elevation-card-*): the
  // general levels 1 and 2 read as almost flat on a card, so a raised card
  // casts a firmer contact shadow and each step lifts visibly.
  elevationSm: {
    "--eluan-card-shadow": "var(--elevation-card-sm)",
  },
  elevationMd: {
    "--eluan-card-shadow": "var(--elevation-card-md)",
  },
  elevationLg: {
    "--eluan-card-shadow": "var(--elevation-card-lg)",
  },
  // A clickable card presses (motion.press). Its shadow rises to the top card
  // level on a (gated) hover and settles to the middle one while pressed; a
  // static card never moves.
  clickable: {
    boxShadow: {
      default: "var(--eluan-card-shadow)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--elevation-card-lg)",
      },
      ":active": {
        default: "var(--elevation-card-md)",
        "@media (hover: hover) and (pointer: fine)": "var(--elevation-card-md)",
      },
    },
    cursor: "pointer",
    // A clickable card is usually given role="button" or wraps a link: when it
    // takes keyboard focus itself, it rings like any control.
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
  },
  // The title is one step above the card's body text and the padding one
  // step below the page gutter, so the heading stays in proportion to what's
  // in the card.
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-xs)",
    paddingBlockEnd: {
      default: "var(--spacing-md)",
      // A card that is only a header closes on the full padding.
      ":last-child": "var(--spacing-xl)",
    },
    paddingBlockStart: "var(--spacing-xl)",
    paddingInline: "var(--spacing-xl)",
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "var(--font-size-lg)",
    fontWeight: 600,
    letterSpacing: "var(--letter-spacing-lg)",
    lineHeight: "var(--line-height-lg)",
  },
  description: {
    color: "var(--interactive-fg-alt)",
    fontSize: "var(--font-size-sm)",
    letterSpacing: "var(--letter-spacing-sm)",
    lineHeight: "var(--line-height-sm)",
  },
  content: {
    paddingBlockEnd: "var(--spacing-xl)",
    paddingInline: "var(--spacing-xl)",
  },
  footer: {
    alignItems: "center",
    display: "flex",
    paddingBlockEnd: "var(--spacing-xl)",
    paddingInline: "var(--spacing-xl)",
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
