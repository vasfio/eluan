import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import * as stylex from "@stylexjs/stylex"
import { X } from "lucide-react"

import { usePortalContainer } from "../providers/portal-container"
import { motion } from "./motion-shared"

const Sheet = SheetPrimitive.Root

const SheetTrigger = SheetPrimitive.Trigger

const SheetClose = SheetPrimitive.Close

const SheetPortal = SheetPrimitive.Portal

export type SheetOverlayProps = Omit<
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>,
  "className" | "style"
>

type SheetSide = "top" | "bottom" | "left" | "right"

export type SheetContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content>,
  "className" | "style"
> & {
  layout?: "default" | "headerNavigation" | "navigationDrawer"
  side?: SheetSide
  /**
   * Element to portal into, overriding `PortalContainerProvider`.
   * Defaults to the nearest provider's container, then `document.body`.
   */
  container?: HTMLElement | null
}

export type SheetDivProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "className" | "style"
>

export type SheetTitleProps = Omit<
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>,
  "className" | "style"
>

export type SheetDescriptionProps = Omit<
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>,
  "className" | "style"
>

// Motion: the content slides in from its edge and the scrim fades
// (motion.sheet<Side> / motion.sheetScrim, --duration-xl in, --duration-lg
// out, --ease-sheet). Reduced motion is handled by the tokens: the sheet
// fades instead of sliding.
const styles = stylex.create({
  overlay: {
    backgroundColor: "var(--overlay-bg)",
    inset: 0,
    opacity: 0.8,
    position: "fixed",
    zIndex: 50,
  },
  content: {
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border)",
    borderStyle: "solid",
    boxShadow: "var(--elevation-4)",
    // A column, like Drawer: header and body stack from the top and
    // SheetFooter's auto top margin pins it to the bottom of a side sheet.
    // A top or bottom sheet is as tall as its content, so nothing stretches.
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-md)",
    padding: "var(--spacing-lg)",
    position: "fixed",
    zIndex: 50,
  },
  contentTop: {
    borderBottomWidth: 1,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    left: 0,
    right: 0,
    top: 0,
  },
  contentBottom: {
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 1,
    bottom: 0,
    left: 0,
    right: 0,
  },
  contentLeft: {
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 1,
    borderTopWidth: 0,
    bottom: 0,
    height: "100%",
    left: 0,
    top: 0,
    overflowY: "auto",
    width: "75%",
    "@media (min-width: 640px)": {
      maxWidth: "24rem",
    },
  },
  contentRight: {
    borderBottomWidth: 0,
    borderLeftWidth: 1,
    borderRightWidth: 0,
    borderTopWidth: 0,
    bottom: 0,
    height: "100%",
    right: 0,
    top: 0,
    overflowY: "auto",
    width: "75%",
    "@media (min-width: 640px)": {
      maxWidth: "24rem",
    },
  },
  contentHeaderNavigation: {
    borderColor: "var(--container-border-alt)",
    width: "18.75rem",
    "@media (min-width: 640px)": {
      width: "25rem",
    },
  },
  contentNavigationDrawer: {
    padding: 0,
    width: "16rem",
  },
  close: {
    backgroundColor: "transparent",
    borderWidth: 0,
    borderRadius: "var(--control-radius)",
    color: "inherit",
    opacity: {
      default: 0.7,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": 1,
      },
    },
    padding: 0,
    position: "absolute",
    right: "var(--spacing-md)",
    top: "var(--spacing-md)",
    ":focus": {
      outlineStyle: "none",
    },
    ":focus-visible": {
      outlineColor: "var(--focus-ring)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      pointerEvents: "none",
    },
    "[data-state=open]": {
      backgroundColor: "var(--container-bg-alt)",
    },
  },
  closeIcon: {
    height: "var(--size-xxs)",
    width: "var(--size-xxs)",
  },
  visuallyHidden: {
    borderWidth: 0,
    clip: "rect(0, 0, 0, 0)",
    height: 1,
    margin: -1,
    overflow: "hidden",
    padding: 0,
    position: "absolute",
    whiteSpace: "nowrap",
    width: 1,
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-xs)",
    textAlign: "center",
    "@media (min-width: 640px)": {
      textAlign: "left",
    },
  },
  footer: {
    display: "flex",
    flexDirection: "column-reverse",
    gap: "var(--spacing-xs)",
    marginTop: "auto",
    "@media (min-width: 640px)": {
      flexDirection: "row",
      justifyContent: "flex-end",
    },
  },
  title: {
    color: "var(--interactive-fg)",
    fontFamily: "var(--font-heading)",
    fontSize: "var(--font-size-lg)",
    fontWeight: 600,
  },
  description: {
    color: "var(--interactive-fg-alt)",
    fontSize: "var(--font-size-sm)",
  },
})

const sheetMotion = {
  top: motion.sheetTop,
  right: motion.sheetRight,
  bottom: motion.sheetBottom,
  left: motion.sheetLeft,
} satisfies Record<SheetSide, stylex.StyleXStyles>

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Overlay>,
  SheetOverlayProps
>(({ ...props }, ref) => (
  <SheetPrimitive.Overlay
    ref={ref}
    {...props}
    {...stylex.props(styles.overlay, motion.sheetScrim)}
  />
))
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName

const SheetContent = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Content>,
  SheetContentProps
>(({ container, layout = "default", side = "right", children, ...props }, ref) => {
  const portalContainer = usePortalContainer()
  return (
    <SheetPortal container={container ?? portalContainer}>
      <SheetOverlay />
      <SheetPrimitive.Content
        ref={ref}
        {...props}
        {...stylex.props(
          styles.content,
          side === "top" && styles.contentTop,
          side === "bottom" && styles.contentBottom,
          side === "left" && styles.contentLeft,
          side === "right" && styles.contentRight,
          sheetMotion[side],
          layout === "headerNavigation" && styles.contentHeaderNavigation,
          layout === "navigationDrawer" && styles.contentNavigationDrawer
        )}
      >
        <SheetPrimitive.Close {...stylex.props(styles.close, motion.state)}>
          <X aria-hidden="true" {...stylex.props(styles.closeIcon)} />
          <span {...stylex.props(styles.visuallyHidden)}>Close</span>
        </SheetPrimitive.Close>
        {children}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
})
SheetContent.displayName = SheetPrimitive.Content.displayName

const SheetHeader = ({
  ...props
}: SheetDivProps) => (
  <div
    {...props}
    {...stylex.props(styles.header)}
  />
)
SheetHeader.displayName = "SheetHeader"

const SheetFooter = ({
  ...props
}: SheetDivProps) => (
  <div
    {...props}
    {...stylex.props(styles.footer)}
  />
)
SheetFooter.displayName = "SheetFooter"

const SheetTitle = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Title>,
  SheetTitleProps
>(({ ...props }, ref) => (
  <SheetPrimitive.Title
    ref={ref}
    {...props}
    {...stylex.props(styles.title)}
  />
))
SheetTitle.displayName = SheetPrimitive.Title.displayName

const SheetDescription = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Description>,
  SheetDescriptionProps
>(({ ...props }, ref) => (
  <SheetPrimitive.Description
    ref={ref}
    {...props}
    {...stylex.props(styles.description)}
  />
))
SheetDescription.displayName = SheetPrimitive.Description.displayName

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}

export type SheetProps = React.ComponentProps<typeof Sheet>
