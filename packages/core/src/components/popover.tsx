import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import * as stylex from "@stylexjs/stylex"

import { usePortalContainer } from "../providers/portal-container"
import { motion, motionOrigin } from "./motion-shared"

const Popover = PopoverPrimitive.Root

const PopoverTrigger = PopoverPrimitive.Trigger

export type PopoverContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>,
  "className" | "style"
> & {
  layout?: "default" | "calendar" | "calendarSingle" | "matchTrigger"
  /**
   * Element to portal into, overriding `PortalContainerProvider`.
   * Defaults to the nearest provider's container, then `document.body`.
   */
  container?: HTMLElement | null
}

// Motion: the content pops from its trigger (motion.pop with Radix's
// transform-origin).
const styles = stylex.create({
  content: {
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border)",
    borderRadius: "var(--curves-lg)",
    borderStyle: "solid",
    borderWidth: 1,
    boxShadow: "var(--elevation-3)",
    color: "var(--interactive-fg)",
    // UI text by default: the small step with its own line height and normal
    // tracking, so text and headings inside are compact without styling
    // them, instead of inheriting the page's (fluid) body size.
    fontSize: "var(--font-size-sm)",
    letterSpacing: "var(--letter-spacing-sm)",
    lineHeight: "var(--line-height-sm)",
    // Never taller than the room Radix measured between the trigger and the
    // viewport edge (collision padding already taken off); scroll beyond it.
    maxHeight: "var(--radix-popover-content-available-height)",
    outlineStyle: "none",
    overflowY: "auto",
    padding: "var(--spacing-md)",
    width: "18rem",
    zIndex: 50,
  },
  calendar: {
    minWidth: 0,
    padding: 0,
    width: "auto",
  },
  /* Fill the trigger's width (e.g. a max-width DatePicker field) but never
     shrink below the calendar's intrinsic size. */
  calendarSingle: {
    minWidth: "fit-content",
    width: "var(--radix-popover-trigger-width)",
  },
  matchTrigger: {
    padding: 0,
    width: "var(--radix-popover-trigger-width)",
  },
})

// `collisionPadding` is a number of pixels because Radix measures in them. 8
// is the default HoverCard uses too.
const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(({ align = "center", collisionPadding = 8, container, layout = "default", sideOffset = 4, ...props }, ref) => {
  const portalContainer = usePortalContainer()
  return (
    <PopoverPrimitive.Portal container={container ?? portalContainer}>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...props}
        {...stylex.props(
          styles.content,
          motion.pop,
          motionOrigin.popover,
          layout === "calendar" && styles.calendar,
          layout === "calendarSingle" && styles.calendar,
          layout === "calendarSingle" && styles.calendarSingle,
          layout === "matchTrigger" && styles.matchTrigger
        )}
      />
    </PopoverPrimitive.Portal>
  )
})
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export { Popover, PopoverTrigger, PopoverContent }

export type PopoverProps = React.ComponentProps<typeof Popover>
