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

interface SegmentedControlContextValue {
  size: SegmentedControlSize
  fullWidth: boolean
  disabled: boolean
  /** The sliding indicator is measured and drawn: segments drop their own fill. */
  indicator: boolean
}

const SegmentedControlContext =
  React.createContext<SegmentedControlContextValue>({
    size: "default",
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
    backgroundColor: "var(--control-well-bg)",
    borderRadius: "var(--control-radius)",
    boxShadow: "var(--control-well-shadow)",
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
  // The raised chip that travels between segments. Drawn first, so the
  // (positioned) segments paint over it.
  indicator: {
    backgroundColor: "var(--control-bg)",
    borderRadius: "var(--control-radius)",
    boxShadow: "var(--control-shadow)",
    pointerEvents: "none",
    position: "absolute",
  },
  // Segments change colour with motion.state; hover is gated behind
  // (hover: hover) and (pointer: fine). Disabled segments take no pointer
  // events, so hover can't reach them.
  segment: {
    alignItems: "center",
    backgroundColor: "transparent",
    backgroundImage: "none",
    borderRadius: "var(--control-radius)",
    borderWidth: 0,
    color: {
      default: "var(--control-well-fg)",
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
      outlineColor: "var(--focus-ring)",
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
      backgroundColor: "var(--control-bg)",
      boxShadow: "var(--control-shadow)",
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
    { size = "default", fullWidth = false, disabled = false, children, ...props },
    ref
  ) => {
    const listRef = React.useRef<HTMLDivElement>(null)
    const slider = useSlidingIndicator(listRef)
    const indicator = slider !== null

    const context = React.useMemo<SegmentedControlContextValue>(
      () => ({ size, fullWidth, disabled, indicator }),
      [size, fullWidth, disabled, indicator]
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
            {...stylex.props(styles.track, fullWidth && styles.trackFullWidth)}
          >
            {slider && (
              <span
                aria-hidden="true"
                data-segmented-control-indicator=""
                {...stylex.props(styles.indicator, indicatorMotion(slider.direction))}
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
