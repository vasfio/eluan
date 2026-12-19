import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import * as stylex from "@stylexjs/stylex"

import { composeRefs } from "../utils"
import { motion } from "./motion-shared"
import {
  indicatorAttributes,
  indicatorMotion,
  useSlidingIndicator,
} from "./sliding-indicator-shared"

const Tabs = TabsPrimitive.Root

export type TabsListProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>,
  "className" | "style"
>

export type TabsTriggerProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>,
  "className" | "style"
>

export type TabsContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>,
  "className" | "style"
>

// --------------------------------------------
// Sliding indicator
// --------------------------------------------
// The selected segment is one element inside the track, measured and placed
// by useSlidingIndicator (sliding-indicator-shared.ts). A change of selection
// moves it with motion.bubbleForward / bubbleBack: it stretches towards the
// new segment and lands. Anything else (first paint, a resize) puts it in
// place without animating.

/** Whether the list's sliding indicator is drawn (so triggers drop their own fill). */
const TabsIndicatorContext = React.createContext(false)

const styles = stylex.create({
  // Styled from the shared schema tokens (the --interactive-bg-well /
  // --elevation-well track and the --interactive-bg-raised /
  // --elevation-control cap, as SegmentedControl uses), not a private
  // --tabs-* family: a recessed capsule track with a raised active cap.
  // Custom themes restyle it by moving those shared tokens.
  list: {
    alignItems: "stretch",
    backgroundColor: "var(--interactive-bg-well)",
    borderRadius: "var(--curves-control)",
    boxShadow: "var(--elevation-well)",
    color: "var(--interactive-fg-well)",
    display: "inline-flex",
    gap: 0,
    justifyContent: "center",
    // The same 3px inset as SegmentedControl's track, so the cap sits as
    // close to the rim in both.
    padding: "3px",
    // Holds the indicator, which is positioned against it.
    position: "relative",
  },
  // The raised cap that travels between triggers. Drawn first, so the
  // (positioned) triggers paint over it.
  indicator: {
    backgroundColor: "var(--interactive-bg-raised)",
    borderRadius: "var(--curves-control)",
    boxShadow: "var(--elevation-control)",
    pointerEvents: "none",
    position: "absolute",
  },
  trigger: {
    alignItems: "center",
    backgroundColor: "transparent",
    backgroundImage: "none",
    borderWidth: 0,
    borderRadius: "var(--curves-control)",
    color: "var(--interactive-fg-well)",
    cursor: "pointer",
    display: "inline-flex",
    fontSize: "var(--font-size-sm)",
    fontWeight: 500,
    // Compact: a small control's height (as SegmentedControl's segment), so a
    // tab list sits on the same line as sm buttons and inputs. On a coarse
    // pointer the trigger grows to the default control height for the
    // finger.
    height: {
      default: "var(--size-md)",
      "@media (pointer: coarse)": "var(--size-lg)",
    },
    justifyContent: "center",
    lineHeight: 1,
    paddingInline: "var(--spacing-md)",
    position: "relative",
    whiteSpace: "nowrap",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      color: "var(--interactive-fg-disabled)",
      pointerEvents: "none",
    },
    // The fallback until the indicator is measured (and on the server): the
    // active trigger draws its own cap.
    "[data-state=active]": {
      backgroundColor: "var(--interactive-bg-raised)",
      backgroundImage: "none",
      boxShadow: "var(--elevation-control)",
      color: "var(--interactive-fg)",
    },
  },
  // Once the indicator is drawn, it is the cap.
  triggerOnIndicator: {
    "[data-state=active]": {
      backgroundColor: "transparent",
      backgroundImage: "none",
      boxShadow: "none",
      color: "var(--interactive-fg)",
    },
  },
  content: {
    marginTop: "var(--spacing-sm)",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
  },
})

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  TabsListProps
>(({ asChild, children, ...props }, ref) => {
  const listRef = React.useRef<HTMLDivElement>(null)
  const composedRef = React.useMemo(() => composeRefs(ref, listRef), [ref])
  const slider = useSlidingIndicator(listRef)

  const renderContents = (inner: React.ReactNode) => (
    <>
      {slider && (
        <span
          aria-hidden="true"
          data-tabs-indicator=""
          {...stylex.props(styles.indicator, indicatorMotion(slider.direction))}
          {...indicatorAttributes(slider)}
        />
      )}
      <TabsIndicatorContext.Provider value={slider !== null}>
        {inner}
      </TabsIndicatorContext.Provider>
    </>
  )

  // With `asChild`, Radix's Slot needs exactly one element child: the
  // consumer's element stays the list (it gets the ref, the role and the
  // track's styles, `position: relative` included, so it holds the
  // indicator), and the indicator and the Provider go inside it.
  if (asChild && React.isValidElement<{ children?: React.ReactNode }>(children)) {
    return (
      <TabsPrimitive.List
        ref={composedRef}
        asChild
        {...props}
        {...stylex.props(styles.list)}
      >
        {React.cloneElement(children, undefined, renderContents(children.props.children))}
      </TabsPrimitive.List>
    )
  }

  return (
    <TabsPrimitive.List
      ref={composedRef}
      asChild={asChild}
      {...props}
      {...stylex.props(styles.list)}
    >
      {renderContents(children)}
    </TabsPrimitive.List>
  )
})
TabsList.displayName = TabsPrimitive.List.displayName

// Triggers change colour with motion.state.
const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  TabsTriggerProps
>(({ ...props }, ref) => {
  const indicator = React.useContext(TabsIndicatorContext)

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      {...props}
      {...stylex.props(
        styles.trigger,
        motion.state,
        indicator && styles.triggerOnIndicator
      )}
    />
  )
})
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  TabsContentProps
>(({ ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    {...props}
    {...stylex.props(styles.content)}
  />
))
TabsContent.displayName = TabsPrimitive.Content.displayName

export { Tabs, TabsList, TabsTrigger, TabsContent }
