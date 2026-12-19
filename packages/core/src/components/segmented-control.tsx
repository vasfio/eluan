import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"
import {
  indicatorAttributes,
  indicatorMotion,
  useSlidingIndicator,
} from "./sliding-indicator-shared"

type SegmentedControlSize = "default" | "sm"
export type SegmentedControlVariant = "default" | "subtle"

interface SegmentedControlContextValue {
  size: SegmentedControlSize
  variant: SegmentedControlVariant
  fullWidth: boolean
  disabled: boolean
  /** The sliding indicator is measured and drawn: segments drop their own fill. */
  indicator: boolean
}

const SegmentedControlContext =
  React.createContext<SegmentedControlContextValue>({
    size: "default",
    variant: "default",
    fullWidth: false,
    disabled: false,
    indicator: false,
  })

export interface SegmentedControlProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>,
    "className" | "style" | "orientation" | "asChild"
  > {
  size?: SegmentedControlSize
  /**
   * `"default"` is a sunken track with a raised chip on the selected segment.
   * `"subtle"` drops the track (no fill, edge or shadow) and marks the
   * selected segment with a flat neutral fill a step off the background:
   * darker in light and dim, lighter in dark. For a quiet switcher in a
   * toolbar or a header, where a well would be too heavy.
   */
  variant?: SegmentedControlVariant
  fullWidth?: boolean
  disabled?: boolean
}

export type SegmentedControlItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>,
  "className" | "style" | "asChild"
>

// --------------------------------------------
// Sliding indicator
// --------------------------------------------
// The selected segment is one element inside the track, measured and placed
// by useSlidingIndicator (sliding-indicator-shared.ts). A change of selection
// moves it with motion.bubbleForward / bubbleBack: it stretches towards the
// new segment and lands. Anything else (first paint, a resize) puts it in
// place without animating.

const styles = stylex.create({
  root: {
    display: "inline-flex",
    verticalAlign: "middle",
  },
  rootFullWidth: {
    display: "flex",
    width: "100%",
  },
  track: {
    alignItems: "center",
    // A sunken track; the selected segment is a raised chip inside it.
    backgroundColor: "var(--interactive-bg-well)",
    borderRadius: "var(--curves-control)",
    boxShadow: "var(--elevation-well)",
    display: "inline-flex",
    gap: "var(--spacing-xxs)",
    padding: "3px",
    // Holds the indicator, which is positioned against it.
    position: "relative",
  },
  trackFullWidth: {
    display: "flex",
    width: "100%",
  },
  // Subtle: no well. The padding stays, so switching variant doesn't move
  // the segments.
  trackSubtle: {
    backgroundColor: "transparent",
    boxShadow: "none",
  },
  // The raised chip that travels between segments. Drawn first, so the
  // (positioned) segments paint over it.
  indicator: {
    backgroundColor: "var(--interactive-bg-raised)",
    borderRadius: "var(--curves-control)",
    boxShadow: "var(--elevation-control)",
    pointerEvents: "none",
    position: "absolute",
  },
  // Subtle: a flat fill a step off the background (--interactive-bg-selected, the
  // look's "chosen row or pressed toggle"), no raised shadow.
  indicatorSubtle: {
    backgroundColor: "var(--interactive-bg-selected)",
    boxShadow: "none",
  },
  // Segments change colour with motion.state; hover is gated behind
  // (hover: hover) and (pointer: fine). Disabled segments take no pointer
  // events, so hover can't reach them.
  segment: {
    alignItems: "center",
    backgroundColor: "transparent",
    backgroundImage: "none",
    borderRadius: "var(--curves-control)",
    borderWidth: 0,
    color: {
      default: "var(--interactive-fg-well)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg)",
      },
      ":disabled": "var(--interactive-fg-disabled)",
    },
    cursor: "pointer",
    display: "inline-flex",
    fontSize: "var(--font-size-sm)",
    fontWeight: 400,
    height: "var(--size-md)",
    justifyContent: "center",
    paddingInline: "var(--spacing-lg)",
    position: "relative",
    whiteSpace: "nowrap",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      pointerEvents: "none",
    },
    // The fallback until the indicator is measured (and on the server): the
    // active segment draws its own chip.
    "[data-state=active]": {
      backgroundColor: "var(--interactive-bg-raised)",
      boxShadow: "var(--elevation-control)",
      fontWeight: 500,
      color: "var(--interactive-fg)",
    },
  },
  // Once the indicator is drawn, it is the chip.
  segmentOnIndicator: {
    "[data-state=active]": {
      backgroundColor: "transparent",
      boxShadow: "none",
      fontWeight: 500,
      color: "var(--interactive-fg)",
    },
  },
  // The subtle fallback chip, until the indicator is measured.
  segmentSubtle: {
    "[data-state=active]": {
      backgroundColor: "var(--interactive-bg-selected)",
      boxShadow: "none",
      fontWeight: 500,
      color: "var(--interactive-fg-selected)",
    },
  },
  // Subtle labels sit on the page, not in a well: muted ink at rest.
  segmentSubtleLabel: {
    color: {
      default: "var(--interactive-fg-alt)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg)",
      },
      ":disabled": "var(--interactive-fg-disabled)",
    },
  },
  segmentSm: {
    fontSize: "var(--font-size-xs)",
    height: "var(--size-sm)",
    paddingInline: "var(--spacing-md)",
  },
  segmentFullWidth: {
    flexBasis: 0,
    flexGrow: 1,
    flexShrink: 1,
  },
})

const sizeStyles = {
  default: null,
  sm: styles.segmentSm,
} satisfies Record<SegmentedControlSize, stylex.StyleXStyles | null>

const SegmentedControl = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  SegmentedControlProps
>(
  (
    {
      size = "default",
      variant = "default",
      fullWidth = false,
      disabled = false,
      children,
      ...props
    },
    ref
  ) => {
    const listRef = React.useRef<HTMLDivElement>(null)
    const slider = useSlidingIndicator(listRef)
    const indicator = slider !== null

    const context = React.useMemo<SegmentedControlContextValue>(
      () => ({ size, variant, fullWidth, disabled, indicator }),
      [size, variant, fullWidth, disabled, indicator]
    )

    return (
      <TabsPrimitive.Root
        ref={ref}
        {...props}
        {...stylex.props(styles.root, fullWidth && styles.rootFullWidth)}
      >
        <SegmentedControlContext.Provider value={context}>
          <TabsPrimitive.List
            ref={listRef}
            data-variant={variant}
            {...stylex.props(
              styles.track,
              fullWidth && styles.trackFullWidth,
              variant === "subtle" && styles.trackSubtle
            )}
          >
            {slider && (
              <span
                aria-hidden="true"
                data-segmented-control-indicator=""
                {...stylex.props(
                  styles.indicator,
                  variant === "subtle" && styles.indicatorSubtle,
                  indicatorMotion(slider.direction)
                )}
                {...indicatorAttributes(slider)}
              />
            )}
            {children}
          </TabsPrimitive.List>
        </SegmentedControlContext.Provider>
      </TabsPrimitive.Root>
    )
  }
)
SegmentedControl.displayName = "SegmentedControl"

const SegmentedControlItem = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  SegmentedControlItemProps
>(({ disabled, children, ...props }, ref) => {
  const context = React.useContext(SegmentedControlContext)

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      disabled={disabled || context.disabled}
      {...props}
      {...stylex.props(
        styles.segment,
        motion.state,
        context.variant === "subtle" && styles.segmentSubtleLabel,
        context.variant === "subtle" && styles.segmentSubtle,
        context.indicator && styles.segmentOnIndicator,
        sizeStyles[context.size],
        context.fullWidth && styles.segmentFullWidth
      )}
    >
      {children}
    </TabsPrimitive.Trigger>
  )
})
SegmentedControlItem.displayName = "SegmentedControlItem"

export { SegmentedControl, SegmentedControlItem }
