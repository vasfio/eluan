"use client"

import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { Eye, EyeOff, Search, Mail, Lock, Phone, Link } from "lucide-react"

import { motion } from "./motion-shared"

const typeIcons: Record<string, React.ElementType> = {
  search: Search,
  email: Mail,
  password: Lock,
  tel: Phone,
  url: Link,
}

export type InputValidationTone = "none" | "positive" | "destructive"
export type InputTextStyle = "default" | "mono"
export type InputSize = "default" | "lg"
export type InputAttachment = "none" | "start" | "middle"
export type InputTextAlign = "left" | "center"

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "className" | "size" | "style"> {
  /** Show a leading icon. Overrides the auto-icon for the input type. Fitted to the field's icon size. */
  icon?: React.ReactNode
  /** Show a trailing element (e.g. a button) */
  trailing?: React.ReactNode
  attachment?: InputAttachment
  size?: InputSize
  textAlign?: InputTextAlign
  textStyle?: InputTextStyle
  validationTone?: InputValidationTone
}

// Motion: the field uses motion.state (border, background and shadow on
// focus, invalid and disabled; outlines stay instant). The password reveal
// button presses (motion.press) and its eye icons swap in place (motion.swap,
// the hidden one with motion.swapOut).
const styles = stylex.create({
  root: {
    alignItems: "center",
    display: "flex",
    position: "relative",
    width: "100%",
  },
  iconWrap: {
    alignItems: "center",
    color: "var(--interactive-fg-alt)",
    display: "flex",
    // The field's padding is worked out from this size, so an icon passed in
    // is fitted to it rather than drawn at its own.
    height: "var(--size-xxs)",
    left: "var(--spacing-lg)",
    pointerEvents: "none",
    position: "absolute",
    width: "var(--size-xxs)",
  },
  icon: {
    height: "var(--size-xxs)",
    width: "var(--size-xxs)",
  },
  input: {
    // A field is recessed: its own fill, a border and a faint inner shade.
    backgroundColor: "var(--interactive-bg-field)",
    borderColor: "var(--interactive-border-field)",
    borderRadius: "var(--curves-control)",
    borderStyle: "solid",
    borderWidth: 1,
    boxShadow: "var(--elevation-field)",
    color: "var(--interactive-fg)",
    display: "flex",
    fontSize: "var(--font-size-sm)",
    height: "var(--size-lg)",
    paddingBlock: "var(--spacing-sm)",
    width: "100%",
    "::-webkit-search-cancel-button": {
      display: "none",
    },
    "::-webkit-search-decoration": {
      display: "none",
    },
    "::placeholder": {
      color: "var(--interactive-fg-alt)",
    },
    "::file-selector-button": {
      backgroundColor: "transparent",
      borderWidth: 0,
      color: "var(--interactive-fg)",
      fontSize: "var(--font-size-sm)",
      fontWeight: 500,
    },
    ":focus-visible": {
      borderColor: "var(--interactive-border-focus)",
      boxShadow: "var(--elevation-focus)",
      outlineStyle: "none",
    },
    ":disabled": {
      backgroundColor: "var(--interactive-bg-disabled)",
      boxShadow: "none",
      color: "var(--interactive-fg-disabled)",
      cursor: "not-allowed",
    },
    "[aria-invalid=true]": {
      borderColor: "var(--destructive-border)",
    },
  },
  inputInvalidFocus: {
    ":focus-visible": {
      borderColor: "var(--destructive-border)",
      outlineColor: "var(--destructive-border)",
    },
  },
  inputPositive: {
    borderColor: "var(--positive-fg)",
    // Ring in the tone's own colour, like the border; the pale tint it used
    // measured under 1.6:1
    ":focus-visible": {
      outlineColor: "var(--positive-fg)",
    },
  },
  inputDestructive: {
    borderColor: "var(--destructive-fg)",
    ":focus-visible": {
      outlineColor: "var(--destructive-fg)",
    },
  },
  textMono: {
    fontFamily: "var(--font-mono)",
  },
  sizeLg: {
    height: "var(--size-xl)",
  },
  attachmentStart: {
    borderLeftWidth: 0,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  attachmentMiddle: {
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderRadius: 0,
  },
  textCenter: {
    textAlign: "center",
  },
  padLeading: {
    paddingLeft: "calc(var(--spacing-lg) + var(--size-xxs) + var(--spacing-sm))",
  },
  padNoLeading: {
    paddingLeft: "var(--spacing-lg)",
  },
  padTrailing: {
    paddingRight: "calc(var(--spacing-lg) + var(--size-sm) + var(--spacing-sm))",
  },
  padNoTrailing: {
    paddingRight: "var(--spacing-lg)",
  },
  // The reveal button stacks both eye icons in one grid cell so they can
  // swap in place.
  trailingButton: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderWidth: 0,
    borderRadius: "var(--curves-control)",
    color: "var(--interactive-fg-alt)",
    cursor: "pointer",
    display: "inline-grid",
    height: "var(--size-sm)",
    minWidth: "var(--size-sm)",
    padding: 0,
    placeItems: "center",
    position: "absolute",
    right: "var(--spacing-lg)",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
  },
  swapLayer: {
    gridArea: "1 / 1",
  },
  trailingWrap: {
    alignItems: "center",
    display: "flex",
    position: "absolute",
    right: "var(--spacing-lg)",
  },
})

const validationStyles = {
  none: null,
  positive: styles.inputPositive,
  destructive: styles.inputDestructive,
} satisfies Record<InputValidationTone, stylex.StyleXStyles | null>

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type,
      icon,
      trailing,
      attachment = "none",
      size = "default",
      textAlign = "left",
      textStyle = "default",
      validationTone = "none",
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false)

    const isPassword = type === "password"
    const resolvedType = isPassword ? (showPassword ? "text" : "password") : type

    const AutoIcon = type ? typeIcons[type] : undefined
    const customIcon = React.isValidElement(icon)
      ? React.cloneElement(
          icon as React.ReactElement<{ width?: string; height?: string }>,
          { width: "100%", height: "100%" }
        )
      : icon
    const leadingIcon = customIcon ?? (AutoIcon ? <AutoIcon aria-hidden="true" {...stylex.props(styles.icon)} /> : null)
    const hasLeading = !!leadingIcon
    const hasTrailing = !!trailing || isPassword

    return (
      <div {...stylex.props(styles.root)}>
        {hasLeading && (
          <span {...stylex.props(styles.iconWrap)}>{leadingIcon}</span>
        )}
        <input
          type={resolvedType}
          ref={ref}
          {...props}
          {...stylex.props(
            styles.input,
            motion.state,
            props["aria-invalid"] === true && styles.inputInvalidFocus,
            validationStyles[validationTone],
            textStyle === "mono" && styles.textMono,
            size === "lg" && styles.sizeLg,
            attachment === "start" && styles.attachmentStart,
            attachment === "middle" && styles.attachmentMiddle,
            textAlign === "center" && styles.textCenter,
            hasLeading ? styles.padLeading : styles.padNoLeading,
            hasTrailing ? styles.padTrailing : styles.padNoTrailing
          )}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            {...stylex.props(styles.trailingButton, motion.press)}
          >
            <Eye
              aria-hidden="true"
              {...stylex.props(styles.icon, styles.swapLayer, motion.swap, showPassword && motion.swapOut)}
            />
            <EyeOff
              aria-hidden="true"
              {...stylex.props(styles.icon, styles.swapLayer, motion.swap, !showPassword && motion.swapOut)}
            />
          </button>
        )}
        {!isPassword && trailing && (
          <span {...stylex.props(styles.trailingWrap)}>{trailing}</span>
        )}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }
