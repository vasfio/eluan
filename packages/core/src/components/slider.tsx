import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export type SliderSize = "default" | "sm"

export type SliderProps = Omit<
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>,
  "className" | "style"
> & {
  /** Height of the track: `"sm"` for dense layouts. */
  size?: SliderSize
  /**
   * Shows each thumb's value in a small inverse badge under it, and the
   * minimum and maximum at the ends of the track. Both are hidden from
   * assistive technology: each thumb already announces its value.
   */
  showValue?: boolean
  /** Formats the values `showValue` prints. Defaults to the locale's number format. */
  formatValue?: (value: number) => string
}

// Look: a sunken well (the segmented control's track) holding a raised chip
// that fills from the start of the range to the thumb. The thumb is the
// chip's rounded end, marked by a short grip line, so the filled range and
// the handle read as one piece.
//
// Geometry: Radix places a thumb so it stays inside the root at either end
// (its centre runs from half a thumb in, to half a thumb from the end), but
// it ends the range at the value's plain percentage. The track is therefore
// inset by one thumb at the start, and the range pulls back out over it with
// a negative margin: the chip then runs from the root's start (or the first
// thumb's start, in a range) to the last thumb's far edge at every value.
//
// Motion: the range and the thumb's position never transition: Radix places
// them with inline styles on every pointer move, and they must track the
// pointer exactly. The grip and the badge change colour with motion.state.
const styles = stylex.create({
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-xs)",
    width: "100%",
  },
  // Disabled, as a disabled Button: the whole slider at half strength, so
  // the range and the value still read.
  rootDisabled: {
    opacity: 0.5,
  },
  // The well. The padding lives here, not on the Radix root, because Radix
  // positions thumbs against the root's full width.
  well: {
    backgroundColor: "var(--interactive-bg-well)",
    borderRadius: "var(--curves-control)",
    boxShadow: "var(--elevation-well)",
    padding: "3px",
  },
  // The thumb's size: the well's inner height, so the thumb is the round
  // end of the chip.
  sizeDefault: {
    "--eluan-slider-thumb": "var(--size-md)",
  },
  sizeSm: {
    "--eluan-slider-thumb": "var(--size-sm)",
  },
  control: {
    alignItems: "center",
    display: "flex",
    height: "var(--eluan-slider-thumb)",
    position: "relative",
    touchAction: "none",
    userSelect: "none",
    width: "100%",
  },
  track: {
    bottom: 0,
    position: "absolute",
    top: 0,
  },
  trackFromLeft: {
    left: "var(--eluan-slider-thumb)",
    right: 0,
  },
  trackFromRight: {
    left: 0,
    right: "var(--eluan-slider-thumb)",
  },
  // The filled range: a raised chip, the same material as the segmented
  // control's selected segment.
  range: {
    backgroundColor: "var(--interactive-bg-raised)",
    borderRadius: "var(--curves-control)",
    bottom: 0,
    boxShadow: "var(--elevation-control)",
    position: "absolute",
    top: 0,
  },
  rangeFromLeft: {
    marginLeft: "calc(var(--eluan-slider-thumb) * -1)",
  },
  rangeFromRight: {
    marginRight: "calc(var(--eluan-slider-thumb) * -1)",
  },
  thumb: {
    borderRadius: "var(--curves-control)",
    cursor: {
      default: "grab",
      ":active": "grabbing",
    },
    display: "block",
    height: "var(--eluan-slider-thumb)",
    position: "relative",
    width: "var(--eluan-slider-thumb)",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: 0,
      outlineStyle: "solid",
      outlineWidth: "2px",
    },
    "[data-disabled]": {
      cursor: "not-allowed",
      pointerEvents: "none",
    },
  },
  // A short vertical grip line in the middle of the thumb.
  grip: {
    backgroundColor: {
      default: "var(--interactive-border-alt)",
      ":is([role=slider]:hover > *)": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg-alt)",
      },
      ":is([role=slider]:focus-visible > *)": "var(--interactive-fg-alt)",
    },
    borderRadius: "var(--radius-radius-full)",
    height: "50%",
    left: "50%",
    pointerEvents: "none",
    position: "absolute",
    top: "50%",
    translate: "-50% -50%",
    width: "2px",
  },
  // The value under the thumb: a small inverse note, like a tooltip. Placed
  // past the well's padding and the root's gap, so it shares a line with the
  // minimum and maximum.
  badge: {
    backgroundColor: "var(--container-bg-inverse)",
    borderRadius: "var(--curves-sm)",
    color: "var(--container-fg-inverse)",
    fontSize: "var(--font-size-xs)",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 500,
    left: "50%",
    letterSpacing: "var(--letter-spacing-xs)",
    lineHeight: "var(--line-height-xs)",
    paddingInline: "var(--spacing-xs)",
    pointerEvents: "none",
    position: "absolute",
    top: "calc(100% + 3px + var(--spacing-xs))",
    translate: "-50% 0",
    whiteSpace: "nowrap",
  },
  bounds: {
    color: "var(--interactive-fg-alt)",
    display: "flex",
    fontSize: "var(--font-size-xs)",
    fontVariantNumeric: "tabular-nums",
    justifyContent: "space-between",
    letterSpacing: "var(--letter-spacing-xs)",
    lineHeight: "var(--line-height-xs)",
  },
})

const defaultFormat = (value: number) => value.toLocaleString()

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      min = 0,
      max = 100,
      size = "default",
      showValue = false,
      formatValue,
      dir,
      inverted = false,
      disabled = false,
      ...props
    },
    ref
  ) => {
    // The values the badges print: the controlled value, or our own copy of
    // an uncontrolled one.
    const [uncontrolled, setUncontrolled] = React.useState<number[]>(
      defaultValue ?? [min]
    )
    const current = value ?? uncontrolled
    const format = formatValue ?? defaultFormat
    const handleValueChange = (next: number[]) => {
      if (value === undefined) setUncontrolled(next)
      onValueChange?.(next)
    }

    // Which physical edge the range starts from. Radix fills from the right
    // in a right-to-left slider and in an inverted left-to-right one.
    const fromRight = (dir === "rtl") !== inverted
    const thumbCount = (Array.isArray(value) ? value : defaultValue ?? [0]).length

    return (
      <div
        {...stylex.props(
          styles.root,
          size === "sm" ? styles.sizeSm : styles.sizeDefault,
          disabled && styles.rootDisabled
        )}
      >
        <div {...stylex.props(styles.well)}>
          <SliderPrimitive.Root
            ref={ref}
            value={value}
            defaultValue={defaultValue}
            onValueChange={handleValueChange}
            min={min}
            max={max}
            dir={dir}
            inverted={inverted}
            disabled={disabled}
            {...props}
            {...stylex.props(styles.control)}
          >
            <SliderPrimitive.Track
              {...stylex.props(
                styles.track,
                fromRight ? styles.trackFromRight : styles.trackFromLeft
              )}
            >
              <SliderPrimitive.Range
                {...stylex.props(
                  styles.range,
                  fromRight ? styles.rangeFromRight : styles.rangeFromLeft
                )}
              />
            </SliderPrimitive.Track>
            {Array.from({ length: thumbCount }, (_, i) => (
              <SliderPrimitive.Thumb key={i} {...stylex.props(styles.thumb)}>
                <span aria-hidden="true" {...stylex.props(styles.grip, motion.state)} />
                {showValue && current[i] !== undefined && (
                  <span aria-hidden="true" {...stylex.props(styles.badge, motion.state)}>
                    {format(current[i])}
                  </span>
                )}
              </SliderPrimitive.Thumb>
            ))}
          </SliderPrimitive.Root>
        </div>
        {showValue && (
          <div aria-hidden="true" {...stylex.props(styles.bounds)}>
            <span>{format(fromRight ? max : min)}</span>
            <span>{format(fromRight ? min : max)}</span>
          </div>
        )}
      </div>
    )
  }
)
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
