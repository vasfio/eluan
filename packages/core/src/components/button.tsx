import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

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

// Motion: every variant presses (motion.press: colour transitions plus a
// scale to --motion-press-scale on :active). Hover colours are gated behind
// (hover: hover) and (pointer: fine) so a tap doesn't leave them stuck; where a
// variant also has an :active colour, :active repeats the media key so it
// still outranks the gated hover (see motion-shared.ts, rule 4).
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
    backgroundColor: {
      default: "var(--action-primary-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-primary-bg-hover)",
      },
      ":active": {
        default: "var(--action-primary-bg-active)",
        "@media (hover: hover) and (pointer: fine)": "var(--action-primary-bg-active)",
      },
    },
    backgroundImage: "var(--control-solid-sheen)",
    boxShadow: "var(--control-solid-shadow)",
    color: "var(--action-primary-fg)",
  },
  variantDestructive: {
    backgroundColor: {
      default: "var(--destructive-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--destructive-bg-hover)",
      },
      ":active": {
        default: "var(--destructive-bg-active)",
        "@media (hover: hover) and (pointer: fine)": "var(--destructive-bg-active)",
      },
    },
    boxShadow: "var(--elevation-control-solid)",
    color: "var(--destructive-fg)",
  },
  variantCaution: {
    backgroundColor: {
      default: "var(--cautionary-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--cautionary-bg-alt)",
      },
    },
    borderColor: "transparent",
    color: "var(--cautionary-fg)",
  },
  variantPositive: {
    backgroundColor: {
      default: "var(--positive-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--positive-bg-alt)",
      },
    },
    borderColor: "transparent",
    color: "var(--positive-fg)",
  },
  // A raised control in the surface colour. The elevation token draws the
  // edge, so the border keeps its width and gives up its colour.
  variantOutline: {
    backgroundColor: {
      default: "var(--control-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--control-bg-hover)",
      },
      ":active": {
        default: "var(--action-secondary-bg-active)",
        "@media (hover: hover) and (pointer: fine)": "var(--action-secondary-bg-active)",
      },
    },
    borderColor: "transparent",
    borderWidth: 1,
    boxShadow: "var(--control-shadow)",
    color: {
      default: "var(--action-secondary-fg)",
      ":active": "var(--action-secondary-fg-active)",
    },
  },
  variantDashed: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-secondary-bg-hover)",
      },
      ":active": {
        default: "var(--action-secondary-bg-active)",
        "@media (hover: hover) and (pointer: fine)": "var(--action-secondary-bg-active)",
      },
    },
    borderColor: "var(--action-secondary-border)",
    borderStyle: "dashed",
    borderWidth: 1,
    color: {
      default: "var(--container-fg-alt)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--container-fg)",
      },
    },
  },
  variantSecondary: {
    backgroundColor: {
      default: "var(--action-neutral-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-neutral-bg-hover)",
      },
    },
    boxShadow: "var(--control-shadow)",
    color: "var(--action-neutral-fg)",
  },
  variantGhost: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    color: {
      default: "var(--action-tertiary-fg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-tertiary-fg-alt)",
      },
    },
  },
  variantMutedGhost: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    color: {
      default: "var(--container-fg-alt)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--container-fg)",
      },
    },
  },
  variantDangerGhost: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--destructive-bg-alt)",
      },
    },
    color: {
      default: "var(--container-fg-alt)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--destructive-fg)",
      },
    },
  },
  variantFadedGhost: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    color: {
      default: "var(--container-fg-alt)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--container-fg)",
      },
    },
    opacity: {
      default: 0.6,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": 1,
      },
    },
  },
  // A field trigger (DatePicker) is pressed, not typed into, so it is raised
  // like a select trigger. The elevation token draws its edge.
  variantInput: {
    backgroundColor: {
      default: "var(--control-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderColor: "transparent",
    borderWidth: 1,
    boxShadow: "var(--control-shadow)",
    color: "var(--interactive-fg)",
    fontWeight: 400,
    // Field triggers (DatePicker) line their text up with Input and Select.
    paddingInline: "var(--spacing-lg)",
    // Kept in the legacy namespace form so it overrides base's `:disabled`
    // opacity (the same StyleX key); the two syntaxes don't merge.
    ":disabled": {
      backgroundColor: "var(--interactive-bg-disabled)",
      borderColor: "var(--interactive-border-disabled)",
      boxShadow: "none",
      color: "var(--interactive-fg-disabled)",
      opacity: 1,
    },
  },
  variantInputMuted: {
    backgroundColor: {
      default: "var(--control-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderColor: "transparent",
    borderWidth: 1,
    boxShadow: "var(--control-shadow)",
    color: "var(--interactive-fg-alt)",
    fontWeight: 400,
    // Field triggers (DatePicker) line their text up with Input and Select.
    paddingInline: "var(--spacing-lg)",
    // Kept in the legacy namespace form so it overrides base's `:disabled`
    // opacity (the same StyleX key); the two syntaxes don't merge.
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
    textDecorationLine: {
      default: null,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "underline",
      },
    },
    textUnderlineOffset: "var(--spacing-xs)",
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
          motion.press,
          variantStyles[variant],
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
