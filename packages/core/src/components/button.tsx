import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

/**
 * The hierarchy, most to least prominent: `default` (primary) > `secondary` >
 * `tertiary` > `ghost`. `destructive` is as prominent as `default`, in red.
 */
export type ButtonVariant =
  | "default"
  | "destructive"
  | "caution"
  | "positive"
  | "outline"
  | "secondary"
  | "tertiary"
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
   * (`--curves-control`) in every corner style, so `"round"` and `"default"`
   * render the same. Kept so existing code keeps compiling.
   */
  shape?: ButtonShape
  textAlign?: ButtonTextAlign
  /**
   * `default` is the primary action: a solid accent fill with a 1px edge a
   * step darker. `secondary` is the accent as a border and text (one colour)
   * on the raised surface; `tertiary` is a flat, soft accent tint with a
   * faint accent border, not raised; `ghost` has no fill until hovered.
   * `destructive` is a solid deep red with a darker edge, as prominent as
   * `default` and visibly darker.
   * `outline` is a deprecated alias of `secondary`.
   */
  variant?: ButtonVariant
  size?: ButtonSize
}

// Motion: every variant presses (motion.press: colour transitions plus a
// scale to --motion-press-scale on :active). Hover colours are gated behind
// (hover: hover) and (pointer: fine) so a tap doesn't leave them stuck; where a
// variant also has an :active colour, :active repeats the media key so it
// still outranks the gated hover (see motion-shared.ts, rule 4).
//
// Material: every filled or raised variant lays a top-to-bottom sheen over its
// fill (--elevation-control-solid-sheen on a colour, --elevation-control-sheen on the surface) and
// casts one light 0 1px 2px drop (--elevation-control-solid, or --elevation-control
// where the ring draws the edge). The filled ones (default, destructive) also
// draw a 1px edge a step darker than the fill (--action-primary-border,
// --destructive-solid-border): inside the box, since base is border-box, so
// no height changes, and under the sheen, which paints over the border box.
// Tertiary is the exception: a flat tint and a faint accent border, no sheen
// and no drop, so it never reads as raised. Secondary is flat in dark too:
// there it takes the surface it sits on (see variantSecondary). Each :active pairs its fill with a
// text colour checked against it, so a pressed button stays legible.
const styles = stylex.create({
  base: {
    alignItems: "center",
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: "var(--curves-control)",
    boxSizing: "border-box",
    display: "inline-flex",
    fontSize: "var(--font-size-sm)",
    fontWeight: 450,
    gap: "var(--spacing-xs)",
    justifyContent: "center",
    textDecorationLine: "none",
    whiteSpace: "nowrap",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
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
    backgroundImage: "var(--elevation-control-solid-sheen)",
    borderColor: "var(--action-primary-border)",
    borderWidth: 1,
    boxShadow: "var(--elevation-control-solid)",
    color: "var(--action-primary-fg)",
  },
  // As prominent as the primary action: a solid deep red with white on it,
  // a darker edge, the same sheen and drop. Darker than the orange accent,
  // so the two never read as the same button.
  variantDestructive: {
    backgroundColor: {
      default: "var(--destructive-solid-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--destructive-solid-bg-hover)",
      },
      ":active": {
        default: "var(--destructive-solid-bg-active)",
        "@media (hover: hover) and (pointer: fine)": "var(--destructive-solid-bg-active)",
      },
    },
    backgroundImage: "var(--elevation-control-solid-sheen)",
    borderColor: "var(--destructive-solid-border)",
    borderWidth: 1,
    boxShadow: "var(--elevation-control-solid)",
    color: "var(--destructive-solid-fg)",
  },
  variantCaution: {
    backgroundColor: {
      default: "var(--cautionary-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--cautionary-bg-alt)",
      },
    },
    backgroundImage: "var(--elevation-control-sheen)",
    borderColor: "transparent",
    boxShadow: "var(--elevation-control-solid)",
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
    backgroundImage: "var(--elevation-control-sheen)",
    borderColor: "transparent",
    boxShadow: "var(--elevation-control-solid)",
    color: "var(--positive-fg)",
  },
  // Secondary: the accent as its border and text (--action-secondary-border
  // is --action-secondary-fg by default) and an accent tint on hover and
  // press. In light and dim it is raised: the raised surface as its fill
  // (--action-secondary-bg), with the sheen and the solid control's drop (the
  // border draws the edge, so no ring). In dark it takes the surface it sits
  // on and is flat: the fill is transparent, the tints are the accent over
  // that surface, and there is no sheen and no drop. Its own tokens carry
  // the per-mode difference (--action-secondary-bg, -sheen, -shadow). The
  // label holds 4.5:1 or better on every surface and tint it meets.
  variantSecondary: {
    backgroundColor: {
      default: "var(--action-secondary-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-secondary-bg-hover)",
      },
      ":active": {
        default: "var(--action-secondary-bg-active)",
        "@media (hover: hover) and (pointer: fine)": "var(--action-secondary-bg-active)",
      },
    },
    backgroundImage: "var(--action-secondary-sheen)",
    borderColor: "var(--action-secondary-border)",
    borderWidth: 1,
    boxShadow: "var(--action-secondary-shadow)",
    color: "var(--action-secondary-fg)",
  },
  // Tertiary: quieter than secondary, and flat. A soft accent tint with a
  // faint accent border (stronger on hover and press) and accent text; the
  // tint deepens on hover and press. No sheen and no drop: it lies on the
  // page rather than rising from it. It still presses (motion.press), as
  // every button does.
  variantTertiary: {
    backgroundColor: {
      default: "var(--action-tertiary-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-tertiary-bg-hover)",
      },
      ":active": {
        default: "var(--action-tertiary-bg-active)",
        "@media (hover: hover) and (pointer: fine)": "var(--action-tertiary-bg-active)",
      },
    },
    borderColor: {
      default: "var(--action-tertiary-border)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-tertiary-border-hover)",
      },
      ":active": {
        default: "var(--action-tertiary-border-hover)",
        "@media (hover: hover) and (pointer: fine)": "var(--action-tertiary-border-hover)",
      },
    },
    borderWidth: 1,
    color: "var(--action-tertiary-fg)",
  },
  variantGhost: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-ghost-bg-hover)",
      },
    },
    color: {
      default: "var(--action-ghost-fg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--action-ghost-fg-hover)",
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
      default: "var(--interactive-bg-raised)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderColor: "transparent",
    borderWidth: 1,
    boxShadow: "var(--elevation-control)",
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
      default: "var(--interactive-bg-raised)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderColor: "transparent",
    borderWidth: 1,
    boxShadow: "var(--elevation-control)",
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
    borderRadius: "var(--curves-control)",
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
  outline: styles.variantSecondary,
  secondary: styles.variantSecondary,
  tertiary: styles.variantTertiary,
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
