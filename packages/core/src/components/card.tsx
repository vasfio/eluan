import * as React from "react"
import * as stylex from "@stylexjs/stylex"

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
    color: "var(--container-fg)",
  },
  // The elevation tokens draw the card's edge as a hairline ring, so a raised
  // card drops its border colour (the width stays, to hold the layout).
  raised: {
    borderColor: "transparent",
  },
  // A card is a flat surface: the surface fill and a hairline, no shadow.
  elevationAuto: {
    backgroundColor: "var(--surface-bg)",
    borderColor: "var(--surface-border)",
    boxShadow: "var(--surface-shadow)",
  },
  elevationNone: {
    boxShadow: "none",
  },
  elevationSm: {
    boxShadow: "var(--elevation-1)",
  },
  elevationMd: {
    boxShadow: "var(--elevation-2)",
  },
  elevationLg: {
    boxShadow: "var(--elevation-3)",
  },
  clickable: {
    cursor: "pointer",
    transitionDuration: "200ms",
    transitionProperty: "all",
    transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
    ":hover": {
      boxShadow: "var(--elevation-3)",
      transform: "translateY(-1px)",
    },
    ":active": {
      boxShadow: "var(--elevation-2)",
      transform: "translateY(0)",
    },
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
} satisfies Record<CardElevation, stylex.StyleXStyles | null>

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ clickable = false, elevation = "auto", ...props }, ref) => (
    <div
      ref={ref}
      {...props}
      {...stylex.props(
        styles.root,
        elevation !== "none" && elevation !== "auto" && styles.raised,
        elevationStyles[elevation],
        clickable && styles.clickable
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
