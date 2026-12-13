import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import * as stylex from "@stylexjs/stylex"

import { usePortalContainer } from "../providers/portal-container"
import { motion, motionOrigin } from "./motion-shared"

// The first tooltip waits `delayDuration`; moving to another trigger within
// `skipDelayDuration` of leaving one opens it at once (Radix's `instant-open`,
// which doesn't animate). Radix takes both as numbers of milliseconds.
const TooltipProvider = ({
  delayDuration = 400,
  skipDelayDuration = 300,
  ...props
}: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Provider>) => (
  <TooltipPrimitive.Provider
    delayDuration={delayDuration}
    skipDelayDuration={skipDelayDuration}
    {...props}
  />
)

const Tooltip = TooltipPrimitive.Root

const TooltipTrigger = TooltipPrimitive.Trigger

export type TooltipContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>,
  "className" | "style"
> & {
  /**
   * Element to portal into, overriding `PortalContainerProvider`.
   * Defaults to the nearest provider's container, then `document.body`.
   */
  container?: HTMLElement | null
}

// Motion: motion.tip from the trigger (Radix's transform-origin) on
// `delayed-open`; `instant-open` appears without animating.
const styles = stylex.create({
  content: {
    backgroundColor: "var(--tooltip-bg)",
    borderColor: "var(--container-border)",
    borderRadius: "var(--curves-md)",
    borderStyle: "solid",
    borderWidth: 1,
    boxShadow: "var(--elevation-2)",
    color: "var(--container-fg)",
    fontSize: "var(--font-size-sm)",
    overflow: "hidden",
    paddingBlock: "var(--spacing-xs)",
    paddingInline: "var(--spacing-sm)",
    zIndex: 50,
  },
})

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(({ container, sideOffset = 4, ...props }, ref) => {
  const portalContainer = usePortalContainer()
  return (
    <TooltipPrimitive.Portal container={container ?? portalContainer}>
      <TooltipPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        {...props}
        {...stylex.props(styles.content, motion.tip, motionOrigin.tooltip)}
      />
    </TooltipPrimitive.Portal>
  )
})
TooltipContent.displayName = TooltipPrimitive.Content.displayName

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }

export type TooltipProps = React.ComponentProps<typeof Tooltip>
