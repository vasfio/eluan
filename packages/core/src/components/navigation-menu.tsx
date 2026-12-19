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
// and the viewport's size change between items is instant. Triggers and bar
// links change colour with motion.state; the chevron turns with motion.slide.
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
  // The bar is flat: no fill, no shadow, no ring, no padding of its own. It
  // sits straight on whatever holds it (a Header, the page ground), and that
  // container is the raised thing if anything is. The items are subtle text
  // links on it, never buttons. Only the dropdown viewport floats.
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
  // One look for a trigger and a bar link (navigationMenuTriggerStyle,
  // NavigationMenuBarLink): muted text that inks in on a quiet hover tint.
  // No fill, border or shadow at rest. Hover is gated behind
  // (hover: hover) and (pointer: fine).
  trigger: {
    alignItems: "center",
    appearance: "none",
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    backgroundImage: "none",
    borderRadius: "var(--curves-control)",
    borderWidth: 0,
    boxSizing: "border-box",
    color: {
      default: "var(--interactive-fg-alt)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg)",
      },
    },
    cursor: "pointer",
    display: "inline-flex",
    fontFamily: "inherit",
    fontSize: "var(--font-size-sm)",
    fontWeight: 400,
    height: "var(--size-md)",
    justifyContent: "center",
    paddingInline: "var(--spacing-sm)",
    textDecorationLine: "none",
    whiteSpace: "nowrap",
    width: "max-content",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      color: "var(--interactive-fg-disabled)",
      cursor: "not-allowed",
    },
    // The current page (Radix sets data-active from NavigationMenuLink's
    // `active`): full ink and medium weight, no fill.
    "[data-active]": {
      color: "var(--interactive-fg)",
      fontWeight: 500,
    },
    // The open trigger keeps the hover tint while its panel shows.
    "[data-state=open]": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--interactive-fg)",
    },
  },
  // A link inside an open panel: a full-width row, muted until hovered.
  panelLink: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderRadius: "var(--curves-control)",
    color: {
      default: "var(--container-fg)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg)",
      },
    },
    cursor: "pointer",
    display: "block",
    fontSize: "var(--font-size-sm)",
    paddingBlock: "var(--spacing-xs)",
    paddingInline: "var(--spacing-sm)",
    textDecorationLine: "none",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: 0,
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    "[data-active]": {
      color: "var(--interactive-fg)",
      fontWeight: 500,
    },
  },
  chevron: {
    height: "var(--size-xxs)",
    marginInlineStart: "var(--spacing-xxs)",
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

/**
 * The trigger's class names, for a bar link you render yourself (e.g. a
 * router link through `NavigationMenuLink asChild`). Prefer
 * NavigationMenuBarLink, which applies it for you.
 */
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

// The unstyled Radix link: pass `asChild` and style it yourself, or use one
// of the two styled links below.
const NavigationMenuLink = NavigationMenuPrimitive.Link

export type NavigationMenuBarLinkProps = Omit<
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Link>,
  "className" | "style"
>

/**
 * A plain link in the bar, beside the triggers. It looks exactly like a
 * NavigationMenuTrigger without the chevron. Wrap it in NavigationMenuItem;
 * `active` marks the current page (ink and medium weight, no fill).
 */
const NavigationMenuBarLink = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Link>,
  NavigationMenuBarLinkProps
>((props, ref) => (
  <NavigationMenuPrimitive.Link
    ref={ref}
    {...props}
    {...stylex.props(styles.trigger, motion.state)}
  />
))
NavigationMenuBarLink.displayName = "NavigationMenuBarLink"

export type NavigationMenuPanelLinkProps = NavigationMenuBarLinkProps

/** A link inside an open panel (NavigationMenuContent): a full-width row. */
const NavigationMenuPanelLink = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Link>,
  NavigationMenuPanelLinkProps
>((props, ref) => (
  <NavigationMenuPrimitive.Link
    ref={ref}
    {...props}
    {...stylex.props(styles.panelLink, motion.state)}
  />
))
NavigationMenuPanelLink.displayName = "NavigationMenuPanelLink"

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
  NavigationMenuBarLink,
  NavigationMenuPanelLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
}

export type NavigationMenuProps = React.ComponentPropsWithoutRef<typeof NavigationMenu>
