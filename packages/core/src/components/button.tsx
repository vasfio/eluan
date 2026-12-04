import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import * as stylex from "@stylexjs/stylex"

export type ButtonVariant =
  | "default"
  | "destructive"
  | "caution"
  | "positive"
  | "outline"
  | "dashed"
  | "secondary"
  | "ghost"
  | "mutedGhost"
  | "dangerGhost"
  | "fadedGhost"
  | "input"
  | "inputMuted"
  | "link"

export type ButtonSize =
  | "default"
  | "sm"
  | "lg"
  | "icon"
  | "iconSm"
  | "iconXs"
  | "iconInline"

export type ButtonAlign = "center" | "start"
export type ButtonAttachment = "none" | "start" | "end"
export type ButtonShape = "default" | "round"
export type ButtonTextAlign = "center" | "left"

export interface ButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "style"
  > {
  align?: ButtonAlign
  asChild?: boolean
  attachment?: ButtonAttachment
  fullWidth?: boolean
  /**
   * Has no visible effect: every button is already a capsule
   * (`--control-radius`) in every corner style, so `"round"` and `"default"`
   * render the same. Kept so existing code keeps compiling.
   */
  shape?: ButtonShape
  textAlign?: ButtonTextAlign
  variant?: ButtonVariant
  size?: ButtonSize
}

/* Solid variants nudge down a hair when pressed (see `pressNudge`) */
const RAISED_VARIANTS: ReadonlySet<ButtonVariant> = new Set([
  "default",
  "destructive",
  "caution",
  "positive",
  "secondary",
  "outline",
])

const styles = stylex.create({
  base: {
    alignItems: "center",
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: "var(--control-radius)",
    boxSizing: "border-box",
    display: "inline-flex",
    fontSize: "var(--font-size-sm)",
    fontWeight: 450,
    gap: "var(--spacing-xs)",
    justifyContent: "center",
    textDecorationLine: "none",
    transitionDuration: "150ms",
    transitionProperty: "all",
    transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
    whiteSpace: "nowrap",
    ":focus-visible": {
      outlineColor: "var(--focus-ring)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      opacity: 0.5,
      pointerEvents: "none",
    },
  },
  variantDefault: {
    backgroundColor: "var(--action-primary-bg)",
    backgroundImage: "var(--control-solid-sheen)",
    boxShadow: "var(--control-solid-shadow)",
    color: "var(--action-primary-fg)",
    ":hover": {
      backgroundColor: "var(--action-primary-bg-hover)",
    },
    ":active": {
      backgroundColor: "var(--action-primary-bg-active)",
    },
  },
  /* Solid variants settle a half-pixel into the page when pressed. */
  pressNudge: {
    ":active": {
      transform: "translateY(0.5px)",
    },
  },
  variantDestructive: {
    backgroundColor: "var(--destructive-bg)",
    boxShadow: "var(--elevation-control-solid)",
    color: "var(--destructive-fg)",
    ":hover": {
      backgroundColor: "var(--destructive-bg-hover)",
    },
    ":active": {
      backgroundColor: "var(--destructive-bg-active)",
    },
  },
  variantCaution: {
    backgroundColor: "var(--cautionary-bg)",
    borderColor: "transparent",
    color: "var(--cautionary-fg)",
    ":hover": {
      backgroundColor: "var(--cautionary-bg-alt)",
    },
  },
  variantPositive: {
    backgroundColor: "var(--positive-bg)",
    borderColor: "transparent",
    color: "var(--positive-fg)",
    ":hover": {
      backgroundColor: "var(--positive-bg-alt)",
    },
  },
  // A raised control in the surface colour. The elevation token draws the
  // edge, so the border keeps its width and gives up its colour.
  variantOutline: {
    backgroundColor: "var(--control-bg)",
    borderColor: "transparent",
    borderWidth: 1,
    boxShadow: "var(--control-shadow)",
    color: "var(--action-secondary-fg)",
    ":hover": {
      backgroundColor: "var(--control-bg-hover)",
    },
    ":active": {
      backgroundColor: "var(--action-secondary-bg-active)",
      color: "var(--action-secondary-fg-active)",
    },
  },
  variantDashed: {
    backgroundColor: "transparent",
    borderColor: "var(--action-secondary-border)",
    borderStyle: "dashed",
    borderWidth: 1,
    color: "var(--container-fg-alt)",
    ":hover": {
      backgroundColor: "var(--action-secondary-bg-hover)",
      color: "var(--container-fg)",
    },
    ":active": {
      backgroundColor: "var(--action-secondary-bg-active)",
    },
  },
  variantSecondary: {
    backgroundColor: "var(--action-neutral-bg)",
    boxShadow: "var(--control-shadow)",
    color: "var(--action-neutral-fg)",
    ":hover": {
      backgroundColor: "var(--action-neutral-bg-hover)",
    },
  },
  variantGhost: {
    backgroundColor: "transparent",
    color: "var(--action-tertiary-fg)",
    ":hover": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--action-tertiary-fg-alt)",
    },
  },
  variantMutedGhost: {
    backgroundColor: "transparent",
    color: "var(--container-fg-alt)",
    ":hover": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--container-fg)",
    },
  },
  variantDangerGhost: {
    backgroundColor: "transparent",
    color: "var(--container-fg-alt)",
    ":hover": {
      backgroundColor: "var(--destructive-bg-alt)",
      color: "var(--destructive-fg)",
    },
  },
  variantFadedGhost: {
    backgroundColor: "transparent",
    color: "var(--container-fg-alt)",
    opacity: 0.6,
    ":hover": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--container-fg)",
      opacity: 1,
    },
  },
  // A field trigger (DatePicker) is pressed, not typed into, so it is raised
  // like a select trigger. The elevation token draws its edge.
  variantInput: {
    backgroundColor: "var(--control-bg)",
    borderColor: "transparent",
    borderWidth: 1,
    boxShadow: "var(--control-shadow)",
    color: "var(--interactive-fg)",
    fontWeight: 400,
    // Field triggers (DatePicker) line their text up with Input and Select.
    paddingInline: "var(--spacing-lg)",
    ":hover": {
      backgroundColor: "var(--interactive-bg-hover)",
    },
    ":disabled": {
      backgroundColor: "var(--interactive-bg-disabled)",
      borderColor: "var(--interactive-border-disabled)",
      boxShadow: "none",
      color: "var(--interactive-fg-disabled)",
      opacity: 1,
    },
  },
  variantInputMuted: {
    backgroundColor: "var(--control-bg)",
    borderColor: "transparent",
    borderWidth: 1,
    boxShadow: "var(--control-shadow)",
    color: "var(--interactive-fg-alt)",
    fontWeight: 400,
    // Field triggers (DatePicker) line their text up with Input and Select.
    paddingInline: "var(--spacing-lg)",
    ":hover": {
      backgroundColor: "var(--interactive-bg-hover)",
    },
    ":disabled": {
      backgroundColor: "var(--interactive-bg-disabled)",
      borderColor: "var(--interactive-border-disabled)",
      boxShadow: "none",
      color: "var(--interactive-fg-disabled)",
      opacity: 1,
    },
  },
  variantLink: {
    backgroundColor: "transparent",
    boxShadow: "none",
    color: "var(--action-primary-bg)",
    height: "auto",
    padding: 0,
    textUnderlineOffset: "var(--spacing-xs)",
    ":hover": {
      textDecorationLine: "underline",
    },
  },
  // Inline padding grows with the height, 0.33–0.43 of it across every size
  // and density: sm → md, default → lg, lg → xl.
  sizeDefault: {
    height: "var(--size-lg)",
    paddingBlock: "var(--spacing-sm)",
    paddingInline: "var(--spacing-lg)",
  },
  sizeSm: {
    fontSize: "var(--font-size-xs)",
    height: "var(--size-md)",
    paddingInline: "var(--spacing-md)",
  },
  sizeLg: {
    fontSize: "var(--font-size-base)",
    height: "var(--size-xl)",
    paddingInline: "var(--spacing-xl)",
  },
  sizeIcon: {
    height: "var(--size-lg)",
    width: "var(--size-lg)",
  },
  sizeIconSm: {
    height: "var(--size-md)",
    width: "var(--size-md)",
  },
  sizeIconXs: {
    height: "calc(var(--size-md) - var(--spacing-xs))",
    padding: 0,
    width: "calc(var(--size-md) - var(--spacing-xs))",
  },
  sizeIconInline: {
    height: "auto",
    padding: "var(--spacing-xxs)",
    width: "auto",
  },
  alignStart: {
    justifyContent: "flex-start",
  },
  fullWidth: {
    width: "100%",
  },
  // Same radius as `base`: buttons are capsules already, so `shape="round"`
  // changes nothing. Kept for API stability.
  round: {
    borderRadius: "var(--control-radius)",
  },
  textLeft: {
    textAlign: "left",
  },
  attachmentStart: {
    borderRightWidth: 0,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  attachmentEnd: {
    borderLeftColor: "var(--container-border)",
    borderLeftWidth: 1,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    paddingInline: "var(--spacing-xs)",
  },
})

const variantStyles = {
  default: styles.variantDefault,
  destructive: styles.variantDestructive,
  caution: styles.variantCaution,
  positive: styles.variantPositive,
  outline: styles.variantOutline,
  dashed: styles.variantDashed,
  secondary: styles.variantSecondary,
  ghost: styles.variantGhost,
  mutedGhost: styles.variantMutedGhost,
  dangerGhost: styles.variantDangerGhost,
  fadedGhost: styles.variantFadedGhost,
  input: styles.variantInput,
  inputMuted: styles.variantInputMuted,
  link: styles.variantLink,
} satisfies Record<ButtonVariant, stylex.StyleXStyles>

const sizeStyles = {
  default: styles.sizeDefault,
  sm: styles.sizeSm,
  lg: styles.sizeLg,
  icon: styles.sizeIcon,
  iconSm: styles.sizeIconSm,
  iconXs: styles.sizeIconXs,
  iconInline: styles.sizeIconInline,
} satisfies Record<ButtonSize, stylex.StyleXStyles>

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      align = "center",
      attachment = "none",
      variant = "default",
      size = "default",
      asChild = false,
      fullWidth = false,
      shape = "default",
      textAlign = "center",
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button"

    return (
      <Comp
        ref={ref}
        {...props}
        {...stylex.props(
          styles.base,
          sizeStyles[size],
          variantStyles[variant],
          RAISED_VARIANTS.has(variant) && styles.pressNudge,
          align === "start" && styles.alignStart,
          fullWidth && styles.fullWidth,
          shape === "round" && styles.round,
          textAlign === "left" && styles.textLeft,
          attachment === "start" && styles.attachmentStart,
          attachment === "end" && styles.attachmentEnd
        )}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
