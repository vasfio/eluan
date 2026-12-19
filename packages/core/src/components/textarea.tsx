import * as React from "react"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export interface TextareaProps
  extends Omit<React.ComponentProps<"textarea">, "className" | "style"> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (props, ref) => {
    return (
      <textarea
        ref={ref}
        {...props}
        {...stylex.props(styles.root, motion.state)}
      />
    )
  }
)
Textarea.displayName = "Textarea"

// Motion: border, background and shadow changes (focus, disabled) use
// motion.state, matching Input.
const styles = stylex.create({
  root: {
    backgroundColor: "var(--interactive-bg-field)",
    borderColor: "var(--interactive-border-field)",
    borderRadius: "var(--curves-control-multiline)",
    borderStyle: "solid",
    borderWidth: 1,
    boxShadow: "var(--elevation-field)",
    display: "flex",
    fontSize: "var(--font-size-base)",
    minHeight: 80,
    paddingBlock: "var(--spacing-md)",
    paddingInline: "var(--spacing-lg)",
    width: "100%",
    "::placeholder": {
      color: "var(--interactive-fg-alt)",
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
    "@media (min-width: 768px)": {
      fontSize: "var(--font-size-sm)",
    },
  },
})

export { Textarea }
