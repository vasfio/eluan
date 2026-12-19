import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import * as stylex from "@stylexjs/stylex"
import { X } from "lucide-react"

import { usePortalContainer } from "../providers/portal-container"
import { motion } from "./motion-shared"

const Dialog = DialogPrimitive.Root

const DialogTrigger = DialogPrimitive.Trigger

const DialogPortal = DialogPrimitive.Portal

const DialogClose = DialogPrimitive.Close

export type DialogOverlayProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>,
  "className" | "style"
>

export type DialogContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
  "className" | "style"
> & {
  layout?: "default" | "command"
  /**
   * Element to portal into, overriding `PortalContainerProvider`.
   * Defaults to the nearest provider's container, then `document.body`.
   */
  container?: HTMLElement | null
}

export type DialogDivProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "className" | "style"
>

export type DialogTitleProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>,
  "className" | "style"
>

export type DialogDescriptionProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>,
  "className" | "style"
>

// Motion: the content rises from the centre (motion.riseContent) and the
// scrim fades (motion.riseScrim). The command-palette layout is opened all
// day, so it appears and leaves without animating (docs/motion.md, rule 1).
const styles = stylex.create({
  overlay: {
    backgroundColor: "var(--backgrounds-overlay)",
    inset: 0,
    opacity: 0.8,
    position: "fixed",
    zIndex: 50,
  },
  content: {
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border)",
    borderStyle: "solid",
    borderWidth: 1,
    borderRadius: "var(--curves-container)",
    boxShadow: "var(--elevation-4)",
    // Dialog text is UI text: the scale's base step with its own line height
    // and tracking, not the page's (fluid, reading-sized) body text.
    color: "var(--container-fg)",
    display: "grid",
    fontSize: "var(--font-size-base)",
    gap: "var(--spacing-lg)",
    left: "50%",
    letterSpacing: "var(--letter-spacing-base)",
    lineHeight: "var(--line-height-base)",
    maxWidth: "32rem",
    padding: "var(--spacing-2xl)",
    position: "fixed",
    top: "50%",
    // Centred with the `translate` property rather than `transform`, so the
    // rise's `scale` (applied after `translate`, around the box's own centre)
    // grows the dialog in place instead of drifting it towards the corner.
    translate: "-50% -50%",
    width: "calc(100% - var(--spacing-2xl))",
    zIndex: 50,
  },
  contentCommand: {
    overflow: "hidden",
    padding: 0,
  },
  // A square hit area in the top corner. One spacing step in from the
  // corner (just inside the content's padding) puts its centre on the
  // title's first line. DialogHeader keeps the title clear of it.
  close: {
    alignItems: "center",
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderWidth: 0,
    borderRadius: "var(--curves-control)",
    color: "var(--interactive-fg-alt)",
    display: "inline-flex",
    height: "var(--size-md)",
    justifyContent: "center",
    padding: 0,
    position: "absolute",
    right: "var(--spacing-xl)",
    top: "var(--spacing-xl)",
    width: "var(--size-md)",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
    ":disabled": {
      pointerEvents: "none",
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
  // The header keeps clear of the close button: the button's width and a
  // gap at the end, and the same at the start while the text is centred.
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-xs)",
    paddingInlineEnd: "calc(var(--size-md) + var(--spacing-xs))",
    paddingInlineStart: {
      default: "calc(var(--size-md) + var(--spacing-xs))",
      "@media (min-width: 640px)": 0,
    },
    textAlign: {
      default: "center",
      "@media (min-width: 640px)": "left",
    },
  },
  footer: {
    display: "flex",
    flexDirection: "column-reverse",
    gap: "var(--spacing-sm)",
    "@media (min-width: 640px)": {
      flexDirection: "row",
      justifyContent: "flex-end",
    },
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "var(--font-size-lg)",
    fontWeight: 600,
    letterSpacing: "var(--letter-spacing-lg)",
    lineHeight: "var(--line-height-lg)",
  },
  description: {
    color: "var(--interactive-fg-alt)",
    fontSize: "var(--font-size-sm)",
    letterSpacing: "var(--letter-spacing-sm)",
    lineHeight: "var(--line-height-sm)",
  },
})

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  DialogOverlayProps
>(({ ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    {...props}
    {...stylex.props(styles.overlay, motion.riseScrim)}
  />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ children, container, layout = "default", ...props }, ref) => {
  const portalContainer = usePortalContainer()
  return (
    <DialogPortal container={container ?? portalContainer}>
      {layout === "command" ? (
        <DialogPrimitive.Overlay {...stylex.props(styles.overlay)} />
      ) : (
        <DialogOverlay />
      )}
      <DialogPrimitive.Content
        ref={ref}
        {...props}
        {...stylex.props(
          styles.content,
          layout === "command" ? styles.contentCommand : motion.riseContent
        )}
      >
        {children}
        {/* Command palettes close via Escape/overlay; the X would overlap the
            search input row. */}
        {layout !== "command" && (
          <DialogPrimitive.Close {...stylex.props(styles.close, motion.state)}>
            <X aria-hidden="true" {...stylex.props(styles.closeIcon)} />
            <span {...stylex.props(styles.visuallyHidden)}>Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
})
DialogContent.displayName = DialogPrimitive.Content.displayName

const DialogHeader = ({
  ...props
}: DialogDivProps) => (
  <div
    {...props}
    {...stylex.props(styles.header)}
  />
)
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({
  ...props
}: DialogDivProps) => (
  <div
    {...props}
    {...stylex.props(styles.footer)}
  />
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  DialogTitleProps
>(({ ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    {...props}
    {...stylex.props(styles.title)}
  />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  DialogDescriptionProps
>(({ ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    {...props}
    {...stylex.props(styles.description)}
  />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}

export type DialogProps = React.ComponentProps<typeof Dialog>
