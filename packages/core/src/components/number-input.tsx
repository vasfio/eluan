import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { Minus, Plus } from "lucide-react"
import { Input } from "./input"
import { motion } from "./motion-shared"

export interface NumberInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "className" | "size" | "style" | "type" | "value" | "onChange"> {
  value?: number
  onValueChange?: (value: number | undefined) => void
  min?: number
  max?: number
  step?: number
  showControls?: boolean
  allowNegative?: boolean
  clampOnBlur?: boolean
}

// Motion: the steppers press (motion.press); hover is gated to fine pointers.
const styles = stylex.create({
  controls: {
    display: "flex",
  },
  controlButton: {
    alignItems: "center",
    // The steppers are the ends of the field: one recessed capsule, not two
    // buttons beside an input.
    backgroundColor: {
      default: "var(--interactive-bg-field)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderColor: "var(--interactive-border-field)",
    borderStyle: "solid",
    borderWidth: 1,
    boxShadow: "var(--elevation-field)",
    // A disabled stepper keeps the field's fill and dims its icon.
    // pointerEvents:none keeps the :hover rules from matching it.
    color: {
      default: "var(--interactive-fg-alt)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg)",
      },
      ":disabled": "var(--interactive-fg-disabled)",
    },
    display: "flex",
    height: "var(--size-lg)",
    justifyContent: "center",
    width: "var(--size-lg)",
    ":disabled": {
      cursor: "not-allowed",
      pointerEvents: "none",
    },
  },
  decrementButton: {
    borderRightWidth: 0,
    borderTopLeftRadius: "var(--curves-control)",
    borderBottomLeftRadius: "var(--curves-control)",
  },
  incrementButton: {
    borderLeftWidth: 0,
    borderTopRightRadius: "var(--curves-control)",
    borderBottomRightRadius: "var(--curves-control)",
  },
  icon: {
    height: "var(--size-xxs)",
    width: "var(--size-xxs)",
  },
})

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      onValueChange,
      min,
      max,
      step = 1,
      showControls = true,
      allowNegative = true,
      clampOnBlur = true,
      disabled,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = React.useState<string>(
      value !== undefined ? value.toString() : ""
    )

    React.useEffect(() => {
      if (value !== undefined) {
        setInternalValue(value.toString())
      }
    }, [value])

    const clamp = (val: number): number => {
      let clamped = val
      if (min !== undefined && clamped < min) clamped = min
      if (max !== undefined && clamped > max) clamped = max
      return clamped
    }

    const parseValue = (str: string): number | undefined => {
      if (str === "" || str === "-") return undefined
      const num = parseFloat(str)
      return isNaN(num) ? undefined : num
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let newValue = e.target.value

      // Allow only valid number characters
      if (!allowNegative) {
        newValue = newValue.replace(/-/g, "")
      }

      // Allow typing negative sign and decimal point. The fraction digits sit
      // behind the literal dot, so a long run of digits can only match one way.
      if (!/^-?\d*(?:\.\d*)?$/.test(newValue)) {
        return
      }

      setInternalValue(newValue)
      const parsed = parseValue(newValue)
      onValueChange?.(parsed)
    }

    const handleBlur = () => {
      const parsed = parseValue(internalValue)
      if (parsed !== undefined && clampOnBlur) {
        const clamped = clamp(parsed)
        setInternalValue(clamped.toString())
        onValueChange?.(clamped)
      }
    }

    const increment = () => {
      const current = parseValue(internalValue) ?? 0
      const newValue = clamp(current + step)
      setInternalValue(newValue.toString())
      onValueChange?.(newValue)
    }

    const decrement = () => {
      const current = parseValue(internalValue) ?? 0
      const newValue = clamp(current - step)
      setInternalValue(newValue.toString())
      onValueChange?.(newValue)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "ArrowUp") {
        e.preventDefault()
        increment()
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        decrement()
      }
    }

    const canDecrement = () => {
      const current = parseValue(internalValue) ?? 0
      return min === undefined || current > min
    }

    const canIncrement = () => {
      const current = parseValue(internalValue) ?? 0
      return max === undefined || current < max
    }

    if (!showControls) {
      return (
        <Input
          type="text"
          inputMode="decimal"
          textStyle="mono"
          ref={ref}
          value={internalValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          {...props}
        />
      )
    }

    return (
      <div {...stylex.props(styles.controls)}>
        <button
          type="button"
          aria-label="Decrease"
          {...stylex.props(styles.controlButton, motion.press, styles.decrementButton)}
          onClick={decrement}
          disabled={!canDecrement() || disabled}
          tabIndex={-1}
        >
          <Minus aria-hidden="true" {...stylex.props(styles.icon)} />
        </button>
        <Input
          type="text"
          inputMode="decimal"
          attachment="middle"
          textAlign="center"
          textStyle="mono"
          ref={ref}
          value={internalValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          {...props}
        />
        <button
          type="button"
          aria-label="Increase"
          {...stylex.props(styles.controlButton, motion.press, styles.incrementButton)}
          onClick={increment}
          disabled={!canIncrement() || disabled}
          tabIndex={-1}
        >
          <Plus aria-hidden="true" {...stylex.props(styles.icon)} />
        </button>
      </div>
    )
  }
)
NumberInput.displayName = "NumberInput"

export { NumberInput }
