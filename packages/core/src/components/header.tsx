import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { Menu } from "lucide-react"

import { Button } from "./button"
import { motion } from "./motion-shared"
import { Sheet, SheetContent, SheetTrigger } from "./sheet"

export interface NavItem {
  label: string
  href?: string
  onClick?: () => void
  children?: NavItem[]
  active?: boolean
}

export interface HeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "className" | "style"> {
  logo?: React.ReactNode
  items?: NavItem[]
  actions?: React.ReactNode
  sticky?: boolean
  transparent?: boolean
  mobileBreakpoint?: "sm" | "md" | "lg"
}

const Header = React.forwardRef<HTMLElement, HeaderProps>(
  (
    {
      logo,
      items = [],
      actions,
      sticky = false,
      transparent = false,
      mobileBreakpoint = "md",
      ...props
    },
    ref
  ) => {
    const [mobileOpen, setMobileOpen] = React.useState(false)

    const renderNavItem = (item: NavItem, mobile = false) => {
      // Nav items are plain text links, never buttons: no fill, border or
      // shadow in any state. The current page is told apart by ink colour,
      // medium weight and a hairline underline. Main CTAs go in `actions`.
      const itemProps = stylex.props(
        styles.navItem,
        motion.state,
        mobile && styles.navItemMobile,
        item.active && styles.navItemActive
      )

      if (item.href) {
        return (
          <a
            key={item.label}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            onClick={() => mobile && setMobileOpen(false)}
            {...itemProps}
          >
            {item.label}
          </a>
        )
      }

      return (
        <button
          key={item.label}
          type="button"
          aria-current={item.active ? "page" : undefined}
          onClick={() => {
            item.onClick?.()
            if (mobile) setMobileOpen(false)
          }}
          {...itemProps}
        >
          {item.label}
        </button>
      )
    }

    return (
      <header
        ref={ref}
        {...props}
        {...stylex.props(
          styles.header,
          sticky && styles.sticky,
          transparent && styles.transparent
        )}
      >
        <div {...stylex.props(styles.container)}>
          <div {...stylex.props(styles.logo)}>
            {logo}
          </div>

          <nav {...stylex.props(styles.desktopNav, desktopBreakpointStyles[mobileBreakpoint])}>
            {items.map((item) => renderNavItem(item))}
          </nav>

          <div {...stylex.props(styles.desktopActions, desktopBreakpointStyles[mobileBreakpoint])}>
            {actions}
          </div>

          <div {...stylex.props(mobileBreakpointStyles[mobileBreakpoint])}>
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu aria-hidden="true" {...stylex.props(styles.menuIcon)} />
                  <span {...stylex.props(styles.srOnly)}>Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" layout="headerNavigation">
                <div {...stylex.props(styles.mobilePanel)}>
                  <nav {...stylex.props(styles.mobileNav)}>
                    {items.map((item) => renderNavItem(item, true))}
                  </nav>
                  {actions && (
                    <div {...stylex.props(styles.mobileActions)}>
                      {actions}
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    )
  }
)
Header.displayName = "Header"

const styles = stylex.create({
  header: {
    backdropFilter: "blur(8px)",
    backgroundColor: "var(--container-bg)",
    width: "100%",
  },
  sticky: {
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  transparent: {
    backgroundColor: "transparent",
  },
  container: {
    alignItems: "center",
    boxSizing: "border-box",
    display: "flex",
    height: "calc(var(--size-xl) * 1.5)",
    justifyContent: "space-between",
    marginInline: "auto",
    maxWidth: "80rem",
    paddingInline: "var(--spacing-md)",
    width: "100%",
  },
  logo: {
    alignItems: "center",
    display: "flex",
  },
  desktopNav: {
    alignItems: "center",
    display: "none",
    gap: "var(--spacing-xxs)",
  },
  // A nav item: text on the bar, the height of a small control so it lines up
  // with sm buttons in `actions`. Hover only moves the ink from muted to full
  // (gated behind (hover: hover) and (pointer: fine)); colour changes with
  // motion.state.
  navItem: {
    alignItems: "center",
    appearance: "none",
    backgroundColor: "transparent",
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
    paddingInline: "var(--spacing-sm)",
    textDecorationLine: "none",
    whiteSpace: "nowrap",
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: "1px",
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
  },
  navItemMobile: {
    height: "var(--size-lg)",
    width: "100%",
  },
  // The current page: full ink, medium weight and a hairline underline set
  // well below the text. Plain values replace the hover colour too, so the
  // current item doesn't change on hover.
  navItemActive: {
    color: "var(--interactive-fg)",
    fontWeight: 500,
    textDecorationColor: "var(--interactive-fg-alt)",
    textDecorationLine: "underline",
    textDecorationThickness: "1px",
    textUnderlineOffset: "var(--spacing-xs)",
  },
  desktopActions: {
    alignItems: "center",
    display: "none",
    gap: "var(--spacing-md)",
  },
  mobilePanel: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-md)",
    paddingTop: "var(--spacing-md)",
  },
  mobileNav: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-xxs)",
  },
  mobileActions: {
    borderTopColor: "var(--container-border-alt)",
    borderTopStyle: "solid",
    borderTopWidth: 1,
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-sm)",
    paddingTop: "var(--spacing-md)",
  },
  menuIcon: {
    height: "var(--size-xs)",
    width: "var(--size-xs)",
  },
  srOnly: {
    clip: "rect(0, 0, 0, 0)",
    borderWidth: 0,
    height: 1,
    margin: -1,
    overflow: "hidden",
    padding: 0,
    position: "absolute",
    whiteSpace: "nowrap",
    width: 1,
  },
})

const desktopBreakpointStyles = stylex.create({
  sm: {
    "@media (min-width: 640px)": {
      display: "flex",
    },
  },
  md: {
    "@media (min-width: 768px)": {
      display: "flex",
    },
  },
  lg: {
    "@media (min-width: 1024px)": {
      display: "flex",
    },
  },
})

const mobileBreakpointStyles = stylex.create({
  sm: {
    "@media (min-width: 640px)": {
      display: "none",
    },
  },
  md: {
    "@media (min-width: 768px)": {
      display: "none",
    },
  },
  lg: {
    "@media (min-width: 1024px)": {
      display: "none",
    },
  },
})

export { Header }
