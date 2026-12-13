"use client"

import * as React from "react"
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu"
import * as stylex from "@stylexjs/stylex"
import { ChevronDown } from "lucide-react"

import { motion, motionOrigin } from "./motion-shared"

export type NavigationMenuRootProps = Omit<
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>,
  "className" | "style"
>

export type NavigationMenuListProps = Omit<
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.List>,
  "className" | "style"
>

export type NavigationMenuTriggerProps = Omit<
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Trigger>,
  "className" | "style"
>

export type NavigationMenuContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Content>,
  "className" | "style"
>

export type NavigationMenuViewportProps = Omit<
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Viewport>,
  "className" | "style"
>

export type NavigationMenuIndicatorProps = Omit<
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Indicator>,
  "className" | "style"
>

// Motion: the shared viewport pops down from the menu bar (motion.pop with
// motionOrigin.navigationMenuViewport: Radix gives the viewport no side or
// origin of its own). Content inside it swaps between items without sliding,
// and the viewport's size change between items is instant. Triggers change
// colour with motion.state; the chevron turns with motion.slide.
const styles = stylex.create({
  root: {
    alignItems: "center",
    display: "flex",
    flex: "1 1 0%",
    justifyContent: "center",
    maxWidth: "max-content",
    position: "relative",
    zIndex: 10,
  },
  list: {
    alignItems: "center",
    display: "flex",
    flex: "1 1 0%",
    gap: "var(--spacing-xxs)",
    justifyContent: "center",
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  trigger: {
    alignItems: "center",
    backgroundColor: {
      default: "var(--container-bg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    color: {
      default: null,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg)",
      },
    },
    borderRadius: "var(--control-radius)",
    display: "inline-flex",
    fontSize: "var(--font-size-sm)",
    fontWeight: 500,
    height: "var(--size-lg)",
    justifyContent: "center",
    paddingBlock: "var(--spacing-sm)",
    paddingInline: "var(--spacing-md)",
    width: "max-content",
    ":focus": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--interactive-fg)",
      outlineStyle: "none",
    },
    ":disabled": {
      backgroundColor: "var(--interactive-bg-disabled)",
      color: "var(--interactive-fg-disabled)",
      pointerEvents: "none",
    },
    "[data-active]": {
      backgroundColor: "var(--nav-active-bg)",
    },
    "[data-state=open]": {
      backgroundColor: "var(--interactive-bg-hover)",
    },
  },
  chevron: {
    height: "var(--size-xxs)",
    marginLeft: "var(--spacing-xs)",
    width: "var(--size-xxs)",
  },
  content: {
    left: 0,
    padding: "var(--spacing-lg)",
    top: 0,
    width: "100%",
    "@media (min-width: 768px)": {
      position: "absolute",
      width: "auto",
    },
  },
  // Anchor the single shared viewport to the left edge of the menu bar (below
  // the List) rather than centering it under the whole List — centering makes
  // wide panels read as a detached "popover in the middle". Radix's
  // single-viewport model exposes no per-trigger left offset, so left-aligning
  // under the bar is the closest it can sit to the open trigger.
  viewportWrap: {
    display: "flex",
    justifyContent: "flex-start",
    left: 0,
    position: "absolute",
    top: "100%",
  },
  viewport: {
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border)",
    borderRadius: "var(--curves-lg)",
    borderStyle: "solid",
    borderWidth: 1,
    boxShadow: "var(--elevation-4)",
    color: "var(--container-fg)",
    height: "var(--radix-navigation-menu-viewport-height)",
    marginTop: "var(--spacing-xs)",
    overflow: "hidden",
    position: "relative",
    width: "100%",
    "@media (min-width: 768px)": {
      width: "var(--radix-navigation-menu-viewport-width)",
    },
  },
  indicator: {
    alignItems: "flex-end",
    display: "flex",
    height: "calc(var(--spacing-xs) + var(--spacing-xxs))",
    justifyContent: "center",
    overflow: "hidden",
    top: "100%",
    zIndex: 1,
  },
  indicatorArrow: {
    backgroundColor: "var(--container-bg-alt)",
    borderTopLeftRadius: "var(--curves-sm)",
    boxShadow: "var(--elevation-3)",
    height: "var(--spacing-sm)",
    position: "relative",
    top: "60%",
    transform: "rotate(45deg)",
    width: "var(--spacing-sm)",
  },
})

// Radix sets data-state="open" on the trigger button; StyleX cannot express a
// parent-state selector, so the open-chevron rotation is injected as raw CSS
// keyed on a literal class (mirrors calendar.tsx's approach).
const navigationMenuStyles = `
[data-state="open"] > .eluan-navmenu-chevron {
  transform: rotate(180deg);
}
`

const NavigationMenu = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Root>,
  NavigationMenuRootProps
>(({ children, ...props }, ref) => (
  <NavigationMenuPrimitive.Root
    ref={ref}
    {...props}
    {...stylex.props(styles.root)}
  >
    <style>{navigationMenuStyles}</style>
    {children}
    <NavigationMenuViewport />
  </NavigationMenuPrimitive.Root>
))
NavigationMenu.displayName = NavigationMenuPrimitive.Root.displayName

const NavigationMenuList = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.List>,
  NavigationMenuListProps
>(({ ...props }, ref) => (
  <NavigationMenuPrimitive.List
    ref={ref}
    {...props}
    {...stylex.props(styles.list)}
  />
))
NavigationMenuList.displayName = NavigationMenuPrimitive.List.displayName

const NavigationMenuItem = NavigationMenuPrimitive.Item

const navigationMenuTriggerStyle = () =>
  stylex.props(styles.trigger, motion.state).className ?? ""

const NavigationMenuTrigger = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Trigger>,
  NavigationMenuTriggerProps
>(({ children, ...props }, ref) => {
  const chevronProps = stylex.props(styles.chevron, motion.slide)
  return (
    <NavigationMenuPrimitive.Trigger
      ref={ref}
      {...props}
      {...stylex.props(styles.trigger, motion.state)}
    >
      {children}
      <ChevronDown
        aria-hidden="true"
        className={`${chevronProps.className ?? ""} eluan-navmenu-chevron`}
        style={chevronProps.style}
      />
    </NavigationMenuPrimitive.Trigger>
  )
})
NavigationMenuTrigger.displayName = NavigationMenuPrimitive.Trigger.displayName

const NavigationMenuContent = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Content>,
  NavigationMenuContentProps
>(({ ...props }, ref) => (
  <NavigationMenuPrimitive.Content
    ref={ref}
    {...props}
    {...stylex.props(styles.content)}
  />
))
NavigationMenuContent.displayName = NavigationMenuPrimitive.Content.displayName

const NavigationMenuLink = NavigationMenuPrimitive.Link

const NavigationMenuViewport = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Viewport>,
  NavigationMenuViewportProps
>(({ ...props }, ref) => (
  <div {...stylex.props(styles.viewportWrap)}>
    <NavigationMenuPrimitive.Viewport
      ref={ref}
      {...props}
      {...stylex.props(styles.viewport, motion.pop, motionOrigin.navigationMenuViewport)}
    />
  </div>
))
NavigationMenuViewport.displayName =
  NavigationMenuPrimitive.Viewport.displayName

const NavigationMenuIndicator = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Indicator>,
  NavigationMenuIndicatorProps
>(({ ...props }, ref) => (
  <NavigationMenuPrimitive.Indicator
    ref={ref}
    {...props}
    {...stylex.props(styles.indicator)}
  >
    <div {...stylex.props(styles.indicatorArrow)} />
  </NavigationMenuPrimitive.Indicator>
))
NavigationMenuIndicator.displayName =
  NavigationMenuPrimitive.Indicator.displayName

export {
  navigationMenuTriggerStyle,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
}

export type NavigationMenuProps = React.ComponentPropsWithoutRef<typeof NavigationMenu>
