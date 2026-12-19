"use client"

import * as React from "react"
import * as MenubarPrimitive from "@radix-ui/react-menubar"
import * as stylex from "@stylexjs/stylex"
import { Check, ChevronRight, Circle } from "lucide-react"

import { usePortalContainer } from "../providers/portal-container"
import { motion, motionOrigin } from "./motion-shared"

const MenubarMenu: typeof MenubarPrimitive.Menu = MenubarPrimitive.Menu

const MenubarGroup: typeof MenubarPrimitive.Group = MenubarPrimitive.Group

const MenubarPortal: typeof MenubarPrimitive.Portal = MenubarPrimitive.Portal

const MenubarSub: typeof MenubarPrimitive.Sub = MenubarPrimitive.Sub

const MenubarRadioGroup: typeof MenubarPrimitive.RadioGroup = MenubarPrimitive.RadioGroup

export type MenubarRootProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Root>,
  "className" | "style"
>

export type MenubarTriggerProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Trigger>,
  "className" | "style"
>

export type MenubarSubTriggerProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.SubTrigger>,
  "className" | "style"
> & {
  inset?: boolean
}

export type MenubarContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Content>,
  "className" | "style"
> & {
  /**
   * Element to portal into, overriding `PortalContainerProvider`.
   * Defaults to the nearest provider's container, then `document.body`.
   */
  container?: HTMLElement | null
}

export type MenubarSubContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.SubContent>,
  "className" | "style"
>

export type MenubarItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Item>,
  "className" | "style"
> & {
  inset?: boolean
}

export type MenubarCheckboxItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.CheckboxItem>,
  "className" | "style"
>

export type MenubarRadioItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.RadioItem>,
  "className" | "style"
>

export type MenubarLabelProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Label>,
  "className" | "style"
> & {
  inset?: boolean
}

export type MenubarSeparatorProps = Omit<
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Separator>,
  "className" | "style"
>

export type MenubarShortcutProps = Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "className" | "style"
>

// Motion: Content and SubContent pop from their trigger (motion.pop with
// Radix's transform-origin). Triggers and rows highlight instantly.
const styles = stylex.create({
  root: {
    alignItems: "stretch",
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border)",
    borderRadius: "var(--curves-control)",
    borderStyle: "solid",
    borderWidth: 1,
    display: "flex",
    gap: "var(--spacing-xs)",
    padding: "var(--spacing-xs)",
  },
  trigger: {
    alignItems: "center",
    borderRadius: "var(--curves-control)",
    cursor: "default",
    display: "flex",
    fontSize: "var(--font-size-sm)",
    fontWeight: 500,
    paddingBlock: "var(--spacing-sm)",
    paddingInline: "var(--spacing-sm)",
    userSelect: "none",
    // Triggers are the menubar's tab stop, so keyboard focus takes the
    // standard ring as well as the highlight.
    ":focus": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--interactive-fg)",
    },
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    "[data-state=open]": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--interactive-fg)",
    },
  },
  itemBase: {
    alignItems: "center",
    borderRadius: "var(--curves-md)",
    cursor: "default",
    display: "flex",
    fontSize: "var(--font-size-sm)",
    outlineStyle: "none",
    position: "relative",
    userSelect: "none",
    ":focus": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--interactive-fg)",
    },
    "[data-disabled]": {
      backgroundColor: "var(--interactive-bg-disabled)",
      color: "var(--interactive-fg-disabled)",
      pointerEvents: "none",
    },
  },
  standardItem: {
    paddingBlock: "var(--spacing-sm)",
    paddingInline: "var(--spacing-sm)",
  },
  indicatorItem: {
    paddingBottom: "var(--spacing-sm)",
    paddingLeft: "calc(var(--spacing-lg) + var(--spacing-md))",
    paddingRight: "var(--spacing-sm)",
    paddingTop: "var(--spacing-sm)",
  },
  subTrigger: {
    "[data-state=open]": {
      backgroundColor: "var(--interactive-bg-hover)",
      color: "var(--interactive-fg)",
    },
  },
  inset: {
    paddingLeft: "calc(var(--spacing-lg) + var(--spacing-md))",
  },
  chevron: {
    height: "var(--size-xxs)",
    marginLeft: "auto",
    width: "var(--size-xxs)",
  },
  content: {
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border)",
    borderRadius: "var(--curves-lg)",
    borderStyle: "solid",
    borderWidth: 1,
    color: "var(--container-fg)",
    minWidth: "12rem",
    overflow: "hidden",
    padding: "var(--spacing-xs)",
    zIndex: 50,
  },
  contentShadow: {
    boxShadow: "var(--elevation-3)",
  },
  subContent: {
    minWidth: "8rem",
  },
  indicatorSlot: {
    alignItems: "center",
    display: "flex",
    height: "calc(var(--size-xxs) + var(--spacing-xxs))",
    justifyContent: "center",
    left: "var(--spacing-sm)",
    position: "absolute",
    width: "calc(var(--size-xxs) + var(--spacing-xxs))",
  },
  checkIcon: {
    height: "var(--size-xxs)",
    width: "var(--size-xxs)",
  },
  radioIcon: {
    fill: "currentColor",
    height: "var(--spacing-sm)",
    width: "var(--spacing-sm)",
  },
  label: {
    fontSize: "var(--font-size-sm)",
    fontWeight: 600,
    paddingBlock: "var(--spacing-sm)",
    paddingInline: "var(--spacing-sm)",
  },
  separator: {
    backgroundColor: "var(--container-bg-alt)",
    height: 1,
    marginBlock: "var(--spacing-xxs)",
    marginInline: "calc(-1 * var(--spacing-xs))",
  },
  shortcut: {
    color: "var(--container-fg-alt)",
    fontSize: "var(--font-size-xs)",
    letterSpacing: "0.1em",
    marginLeft: "auto",
  },
})

const Menubar = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Root>,
  MenubarRootProps
>(({ ...props }, ref) => (
  <MenubarPrimitive.Root
    ref={ref}
    {...props}
    {...stylex.props(styles.root)}
  />
))
Menubar.displayName = MenubarPrimitive.Root.displayName

const MenubarTrigger = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Trigger>,
  MenubarTriggerProps
>(({ ...props }, ref) => (
  <MenubarPrimitive.Trigger
    ref={ref}
    {...props}
    {...stylex.props(styles.trigger)}
  />
))
MenubarTrigger.displayName = MenubarPrimitive.Trigger.displayName

const MenubarSubTrigger = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.SubTrigger>,
  MenubarSubTriggerProps
>(({ inset, children, ...props }, ref) => (
  <MenubarPrimitive.SubTrigger
    ref={ref}
    {...props}
    {...stylex.props(
      styles.itemBase,
      styles.standardItem,
      styles.subTrigger,
      inset && styles.inset
    )}
  >
    {children}
    <ChevronRight aria-hidden="true" {...stylex.props(styles.chevron)} />
  </MenubarPrimitive.SubTrigger>
))
MenubarSubTrigger.displayName = MenubarPrimitive.SubTrigger.displayName

const MenubarSubContent = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.SubContent>,
  MenubarSubContentProps
>(({ ...props }, ref) => (
  <MenubarPrimitive.SubContent
    ref={ref}
    {...props}
    {...stylex.props(styles.content, styles.subContent, motion.pop, motionOrigin.menubar)}
  />
))
MenubarSubContent.displayName = MenubarPrimitive.SubContent.displayName

const MenubarContent = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Content>,
  MenubarContentProps
>(
  (
    { align = "start", alignOffset = -4, container, sideOffset = 8, ...props },
    ref
  ) => {
    const portalContainer = usePortalContainer()
    return (
      <MenubarPrimitive.Portal container={container ?? portalContainer}>
        <MenubarPrimitive.Content
          ref={ref}
          align={align}
          alignOffset={alignOffset}
          sideOffset={sideOffset}
          {...props}
          {...stylex.props(
            styles.content,
            styles.contentShadow,
            motion.pop,
            motionOrigin.menubar
          )}
        />
      </MenubarPrimitive.Portal>
    )
  }
)
MenubarContent.displayName = MenubarPrimitive.Content.displayName

const MenubarItem = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Item>,
  MenubarItemProps
>(({ inset, ...props }, ref) => (
  <MenubarPrimitive.Item
    ref={ref}
    {...props}
    {...stylex.props(
      styles.itemBase,
      styles.standardItem,
      inset && styles.inset
    )}
  />
))
MenubarItem.displayName = MenubarPrimitive.Item.displayName

const MenubarCheckboxItem = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.CheckboxItem>,
  MenubarCheckboxItemProps
>(({ children, checked, ...props }, ref) => (
  <MenubarPrimitive.CheckboxItem
    ref={ref}
    checked={checked}
    {...props}
    {...stylex.props(styles.itemBase, styles.indicatorItem)}
  >
    <span {...stylex.props(styles.indicatorSlot)}>
      <MenubarPrimitive.ItemIndicator>
        <Check aria-hidden="true" {...stylex.props(styles.checkIcon)} />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.CheckboxItem>
))
MenubarCheckboxItem.displayName = MenubarPrimitive.CheckboxItem.displayName

const MenubarRadioItem = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.RadioItem>,
  MenubarRadioItemProps
>(({ children, ...props }, ref) => (
  <MenubarPrimitive.RadioItem
    ref={ref}
    {...props}
    {...stylex.props(styles.itemBase, styles.indicatorItem)}
  >
    <span {...stylex.props(styles.indicatorSlot)}>
      <MenubarPrimitive.ItemIndicator>
        <Circle aria-hidden="true" {...stylex.props(styles.radioIcon)} />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.RadioItem>
))
MenubarRadioItem.displayName = MenubarPrimitive.RadioItem.displayName

const MenubarLabel = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Label>,
  MenubarLabelProps
>(({ inset, ...props }, ref) => (
  <MenubarPrimitive.Label
    ref={ref}
    {...props}
    {...stylex.props(styles.label, inset && styles.inset)}
  />
))
MenubarLabel.displayName = MenubarPrimitive.Label.displayName

const MenubarSeparator = React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Separator>,
  MenubarSeparatorProps
>(({ ...props }, ref) => (
  <MenubarPrimitive.Separator
    ref={ref}
    {...props}
    {...stylex.props(styles.separator)}
  />
))
MenubarSeparator.displayName = MenubarPrimitive.Separator.displayName

const MenubarShortcut = ({
  ...props
}: MenubarShortcutProps) => {
  return (
    <span
      {...props}
      {...stylex.props(styles.shortcut)}
    />
  )
}
MenubarShortcut.displayName = "MenubarShortcut"

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
}

export type MenubarProps = React.ComponentPropsWithoutRef<typeof Menubar>
