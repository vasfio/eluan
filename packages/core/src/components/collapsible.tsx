"use client"

import * as React from "react"
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible"
import * as stylex from "@stylexjs/stylex"

import { motion, motionHeight } from "./motion-shared"

const Collapsible = CollapsiblePrimitive.Root

const CollapsibleTrigger = CollapsiblePrimitive.CollapsibleTrigger

export type CollapsibleProps = React.ComponentProps<typeof Collapsible>
export type CollapsibleTriggerProps = React.ComponentProps<
  typeof CollapsibleTrigger
>
export type CollapsibleContentProps = React.ComponentProps<
  typeof CollapsiblePrimitive.CollapsibleContent
>

// Motion: content opens and closes with motion.collapse, its height taken from
// Radix's --radix-collapsible-content-height. Collapsible stays open to
// className/style (it always has been); a caller's className and style are
// appended after the recipe's.
const CollapsibleContent = React.forwardRef<
  React.ElementRef<typeof CollapsiblePrimitive.CollapsibleContent>,
  React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.CollapsibleContent>
>(({ className, style, ...props }, ref) => {
  const sx = stylex.props(motion.collapse, motionHeight.collapsible)
  return (
    <CollapsiblePrimitive.CollapsibleContent
      ref={ref}
      {...props}
      className={[sx.className, className].filter(Boolean).join(" ") || undefined}
      style={sx.style || style ? { ...sx.style, ...style } : undefined}
    />
  )
})
CollapsibleContent.displayName = CollapsiblePrimitive.CollapsibleContent.displayName

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
