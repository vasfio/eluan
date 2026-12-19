import * as React from "react"
import { Slot, Slottable } from "@radix-ui/react-slot"
import * as stylex from "@stylexjs/stylex"
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { useControllableState } from "../utils"
import { Button } from "./button"
import { motion } from "./motion-shared"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./sheet"

const NavigationDrawerContext = React.createContext<{
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
  isMobile: boolean
  /** Whether the mobile (< 768px) sheet is open. Always `false` on desktop. */
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
}>({
  collapsed: false,
  setCollapsed: () => {},
  isMobile: false,
  mobileOpen: false,
  setMobileOpen: () => {},
})

const useNavigationDrawer = () => {
  const context = React.useContext(NavigationDrawerContext)
  if (!context) {
    throw new Error(
      "useNavigationDrawer must be used within a NavigationDrawerProvider"
    )
  }
  return context
}

export interface NavigationDrawerProviderProps {
  children: React.ReactNode
  defaultCollapsed?: boolean
  /**
   * Controlled open state of the mobile (< 768px) sheet. Leave it unset and
   * the provider manages it: the menu button opens the sheet, and clicking a
   * `NavigationDrawerItem` closes it.
   */
  mobileOpen?: boolean
  /** Initial open state of the mobile sheet when uncontrolled. */
  defaultMobileOpen?: boolean
  /**
   * Called whenever the mobile sheet opens or closes — from the menu button,
   * Escape, an overlay click, or a `NavigationDrawerItem` click.
   */
  onMobileOpenChange?: (open: boolean) => void
}

const NavigationDrawerProvider = ({
  children,
  defaultCollapsed = false,
  mobileOpen: mobileOpenProp,
  defaultMobileOpen = false,
  onMobileOpenChange,
}: NavigationDrawerProviderProps) => {
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed)
  const [isMobile, setIsMobile] = React.useState(false)
  const [mobileOpen, setMobileOpen] = useControllableState({
    value: mobileOpenProp,
    defaultValue: defaultMobileOpen,
    onChange: onMobileOpenChange,
  })

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const value = React.useMemo(
    () => ({
      collapsed,
      setCollapsed,
      isMobile,
      mobileOpen: isMobile && mobileOpen,
      setMobileOpen,
    }),
    [collapsed, isMobile, mobileOpen, setMobileOpen]
  )

  return (
    <NavigationDrawerContext.Provider value={value}>
      {children}
    </NavigationDrawerContext.Provider>
  )
}

const NavigationDrawer = React.forwardRef<
  HTMLDivElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style">
>(({ children, ...props }, ref) => {
  const { collapsed, isMobile, mobileOpen, setMobileOpen } = useNavigationDrawer()

  if (isMobile) {
    return (
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <div {...stylex.props(navigationDrawerStyles.mobileTrigger)}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu aria-hidden="true" {...stylex.props(navigationDrawerStyles.menuIcon)} />
              <span {...stylex.props(navigationDrawerStyles.srOnly)}>Open navigation</span>
            </Button>
          </SheetTrigger>
        </div>
        <SheetContent side="left" layout="navigationDrawer">
          {/* The Radix Sheet (Dialog) needs an accessible name; keep it
              visually hidden since the drawer's own content supplies the
              visible branding. */}
          <div {...stylex.props(navigationDrawerStyles.srOnly)}>
            <SheetTitle>Navigation menu</SheetTitle>
          </div>
          <nav {...stylex.props(navigationDrawerStyles.mobileNav)}>{children}</nav>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <aside
      ref={ref}
      data-collapsed={collapsed}
      {...props}
      {...stylex.props(
        navigationDrawerStyles.drawer,
        motion.slideWidth,
        collapsed ? navigationDrawerStyles.drawerCollapsed : navigationDrawerStyles.drawerExpanded
      )}
    >
      {children}
    </aside>
  )
})
NavigationDrawer.displayName = "NavigationDrawer"

export interface NavigationDrawerHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style"> {
  /**
   * A compact mark (a logomark) shown in place of the children while the
   * drawer is collapsed to its icon rail, centred over the item icons.
   * Without it the collapsed header is empty.
   */
  collapsedMark?: React.ReactNode
}

const NavigationDrawerHeader = React.forwardRef<
  HTMLDivElement,
  NavigationDrawerHeaderProps
>(({ children, collapsedMark, ...props }, ref) => {
  const { collapsed } = useNavigationDrawer()

  return (
    <div
      ref={ref}
      {...props}
      {...stylex.props(
        navigationDrawerStyles.header,
        collapsed && navigationDrawerStyles.headerCollapsed
      )}
    >
      {/* Collapsed, the full brand gives way to the compact mark (or to
          nothing). The header keeps its fixed height, so nothing below it
          jumps. */}
      {collapsed ? collapsedMark : children}
    </div>
  )
})
NavigationDrawerHeader.displayName = "NavigationDrawerHeader"

const NavigationDrawerContent = React.forwardRef<
  HTMLDivElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style">
>((props, ref) => (
  <div
    ref={ref}
    {...props}
    {...stylex.props(navigationDrawerStyles.content)}
  />
))
NavigationDrawerContent.displayName = "NavigationDrawerContent"

const NavigationDrawerFooter = React.forwardRef<
  HTMLDivElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style">
>((props, ref) => (
  <div
    ref={ref}
    {...props}
    {...stylex.props(navigationDrawerStyles.footer)}
  />
))
NavigationDrawerFooter.displayName = "NavigationDrawerFooter"

const NavigationDrawerToggle = React.forwardRef<
  HTMLButtonElement,
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style">
>(({ onClick, ...props }, ref) => {
  const { collapsed, setCollapsed, isMobile } = useNavigationDrawer()

  if (isMobile) return null

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="iconSm"
      aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
      onClick={(event) => {
        setCollapsed(!collapsed)
        onClick?.(event)
      }}
      {...props}
    >
      {collapsed ? (
        <PanelLeftOpen aria-hidden="true" {...stylex.props(navigationDrawerStyles.icon)} />
      ) : (
        <PanelLeftClose aria-hidden="true" {...stylex.props(navigationDrawerStyles.icon)} />
      )}
    </Button>
  )
})
NavigationDrawerToggle.displayName = "NavigationDrawerToggle"

const navigationDrawerStyles = stylex.create({
  mobileTrigger: {
    left: "0.75rem",
    position: "fixed",
    top: "0.75rem",
    zIndex: 40,
    "@media (min-width: 768px)": {
      display: "none",
    },
  },
  mobileNav: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  menuIcon: {
    height: "var(--size-xs)",
    width: "var(--size-xs)",
  },
  // The desktop drawer collapses and expands by width (motion.slideWidth:
  // --motion-slide-duration, --ease-in-out), so the content beside it
  // reflows as it moves. Below 768px the drawer is a Sheet from the left and
  // takes the sheet recipe from sheet.tsx.
  drawer: {
    // No border on any side: the drawer is told apart by where it sits, not
    // by a line. NavigationDrawerLayout clears the fill too, so the drawer
    // lies straight on the ground. On its own the drawer is a panel.
    backgroundColor: "var(--eluan-drawer-bg, var(--container-bg))",
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  drawerCollapsed: {
    // Icon-button width plus equal horizontal padding on each side
    // (matching the content/footer inline padding) so items read centered.
    width: "calc((var(--size-md) + var(--size-lg)) / 2 + var(--spacing-md) * 2)",
  },
  drawerExpanded: {
    // 208 / 224 / 240px across the three densities.
    width: "calc(14rem + var(--spacing-density-step, 0) * 1rem)",
  },
  header: {
    alignItems: "center",
    display: "flex",
    height: "var(--size-xl)",
    // Content padding plus item padding, so the app name starts on the same
    // line as the item icons below it.
    paddingInline: "calc(var(--spacing-md) * 2)",
  },
  headerCollapsed: {
    // Centre the collapsed mark over the item icons.
    justifyContent: "center",
    paddingInline: "var(--spacing-md)",
  },
  content: {
    flex: 1,
    overflowY: "auto",
    padding: "var(--spacing-md)",
    // The scrollbar shows while the pointer is over the list (gated behind
    // (hover: hover) and (pointer: fine)). One variable feeds both the
    // standard scrollbar-color and the WebKit thumb.
    "--eluan-drawer-scrollbar": {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--container-border-alt)",
      },
    },
    scrollbarColor: "var(--eluan-drawer-scrollbar) transparent",
    scrollbarGutter: "stable",
    "::-webkit-scrollbar": {
      width: "calc(var(--spacing-xs) + var(--spacing-xxs))",
    },
    "::-webkit-scrollbar-thumb": {
      backgroundColor: "var(--eluan-drawer-scrollbar)",
      borderRadius: "var(--radius-radius-full)",
    },
  },
  footer: {
    padding: "var(--spacing-md)",
  },
  icon: {
    height: "var(--size-xxs)",
    width: "var(--size-xxs)",
  },
  // Items change colour with motion.state; hover is gated behind
  // (hover: hover) and (pointer: fine).
  item: {
    alignItems: "center",
    backgroundColor: {
      default: null,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    borderRadius: "var(--curves-control)",
    color: {
      default: "var(--interactive-fg-alt)",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-fg)",
      },
    },
    display: "flex",
    fontSize: "var(--font-size-sm)",
    fontWeight: 400,
    gap: "var(--spacing-md)",
    // Between a small and a default control: 25 / 32 / 40px.
    height: "calc((var(--size-md) + var(--size-lg)) / 2)",
    letterSpacing: "var(--letter-spacing-sm)",
    lineHeight: "var(--line-height-sm)",
    paddingInline: "var(--spacing-md)",
    textDecorationLine: "none",
    // An outline, not a box-shadow (same 1px ring): motion.state transitions
    // box-shadow, and focus rings are instant.
    ":focus-visible": {
      outlineColor: "var(--interactive-border-focus)",
      outlineOffset: 0,
      outlineStyle: "solid",
      outlineWidth: "1px",
    },
  },
  // The current item is a flat capsule in the hairline colour: it reads as
  // selected without being the heaviest thing on screen.
  itemActive: {
    backgroundColor: "var(--interactive-bg-current)",
    color: "var(--interactive-fg)",
    fontWeight: 500,
    // Plain values replace the item's hover colours too: the current item
    // doesn't change on hover.
  },
  itemCollapsed: {
    // Fixed square that centers its icon; the content/footer inline padding
    // supplies the equal space on each side (no justifyContent hack on the
    // container — the drawer width shrinks to fit instead).
    justifyContent: "center",
    paddingInline: 0,
    width: "calc((var(--size-md) + var(--size-lg)) / 2)",
  },
  itemIcon: {
    alignItems: "center",
    display: "flex",
    flexShrink: 0,
    height: "var(--size-xxs)",
    justifyContent: "center",
    width: "var(--size-xxs)",
  },
  itemLabel: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  group: {
    // The first group draws no separator above it when collapsed: there is
    // nothing above it to separate from. Left unset otherwise, so the
    // separator's own fallback (block) applies.
    "--eluan-drawer-separator": {
      default: null,
      ":first-child": "none",
    },
    paddingBlock: "var(--spacing-xs)",
  },
  groupLabel: {
    color: "var(--interactive-fg-alt)",
    fontSize: "var(--font-size-xs)",
    fontWeight: 600,
    margin: 0,
    marginBottom: "var(--spacing-xxs)",
    paddingInline: "var(--spacing-md)",
  },
  // Collapsed to the icon rail, a group's heading becomes a hairline across
  // the rail: the sections stay apart without text that wouldn't fit. The
  // heading itself stays for screen readers.
  groupSeparator: {
    backgroundColor: "var(--container-border-alt)",
    display: "var(--eluan-drawer-separator, block)",
    height: 1,
    marginBlock: "var(--spacing-sm)",
    marginInline: "var(--spacing-xs)",
  },
  groupItems: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-xxs)",
  },
  layout: {
    // The shell is the ground: the drawer, the bar and the content all sit
    // straight on it, with no line between them (see styles.css).
    "--eluan-drawer-bg": "transparent",
    backgroundColor: "var(--backgrounds-page)",
    display: "flex",
    // Fill the parent's height so the sidebar stretches to it. Consumers give
    // the layout a bounded height (a fixed wrapper, or 100vh on the page root).
    height: "100%",
  },
  layoutMain: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    minWidth: 0,
  },
  layoutBar: {
    alignItems: "center",
    display: "flex",
    height: "var(--size-xl)",
    paddingInline: "var(--spacing-sm)",
  },
  layoutContent: {
    flex: 1,
    overflow: "auto",
  },
  srOnly: {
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
})

export interface NavigationDrawerItemProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "style"> {
  icon?: React.ReactNode
  /**
   * Render the item as its single child element — typically a router link
   * such as Next.js `<Link>` — instead of an `<a>`. The icon and the
   * truncating label wrapper are placed inside that element.
   */
  asChild?: boolean
  active?: boolean
}

const NavigationDrawerItem = React.forwardRef<
  HTMLAnchorElement,
  NavigationDrawerItemProps
>(({ icon, active, asChild, children, onClick, ...props }, ref) => {
  const { collapsed, isMobile, setMobileOpen } = useNavigationDrawer()

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    // Picking a destination on a phone should reveal the page it leads to.
    // This deliberately ignores `defaultPrevented`: client-side routers
    // (next/link, or an onClick that calls router.push) prevent the native
    // navigation, but the user still navigated.
    if (isMobile) setMobileOpen(false)
  }

  const renderLabel = (label: React.ReactNode) =>
    collapsed ? null : (
      <span {...stylex.props(navigationDrawerStyles.itemLabel)}>{label}</span>
    )

  const iconSlot = icon ? (
    <span {...stylex.props(navigationDrawerStyles.itemIcon)}>
      {React.isValidElement(icon)
        ? React.cloneElement(
            icon as React.ReactElement<{ width?: string; height?: string }>,
            { width: "100%", height: "100%" }
          )
        : icon}
    </span>
  ) : null

  const itemStyles = stylex.props(
    navigationDrawerStyles.item,
    motion.state,
    active && navigationDrawerStyles.itemActive,
    collapsed && navigationDrawerStyles.itemCollapsed
  )

  if (asChild) {
    // Slottable marks which child is the element to render as, so the icon
    // can sit beside it. The child's own content goes through the label
    // wrapper, giving `<Link><icon/><span>label</span></Link>`.
    const child = React.isValidElement<{ children?: React.ReactNode }>(children)
      ? React.cloneElement(children, undefined, renderLabel(children.props.children))
      : children

    return (
      <Slot ref={ref} {...itemStyles} {...props} onClick={handleClick}>
        {iconSlot}
        <Slottable>{child}</Slottable>
      </Slot>
    )
  }

  return (
    <a ref={ref} {...itemStyles} {...props} onClick={handleClick}>
      {iconSlot}
      {renderLabel(children)}
    </a>
  )
})
NavigationDrawerItem.displayName = "NavigationDrawerItem"

const NavigationDrawerGroup = React.forwardRef<
  HTMLDivElement,
  Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "style"> & { label?: string }
>(({ label, children, ...props }, ref) => {
  const { collapsed } = useNavigationDrawer()

  return (
    <div ref={ref} {...props} {...stylex.props(navigationDrawerStyles.group)}>
      {label &&
        (collapsed ? (
          <>
            <h4 {...stylex.props(navigationDrawerStyles.srOnly)}>{label}</h4>
            <div
              aria-hidden="true"
              data-drawer-separator=""
              {...stylex.props(navigationDrawerStyles.groupSeparator)}
            />
          </>
        ) : (
          <h4 {...stylex.props(navigationDrawerStyles.groupLabel)}>{label}</h4>
        ))}
      <div {...stylex.props(navigationDrawerStyles.groupItems)}>{children}</div>
    </div>
  )
})
NavigationDrawerGroup.displayName = "NavigationDrawerGroup"

/**
 * Layout helper that renders the navigation drawer alongside main content.
 * Wraps everything in the provider so open/close/collapse all work automatically.
 *
 * The collapse/expand toggle sits in a bar above the content column — outside
 * the sidebar panel — so it stays visible and clickable in both the expanded
 * and collapsed states.
 *
 * Usage:
 * ```tsx
 * <NavigationDrawerLayout
 *   sidebar={<>
 *     <NavigationDrawerHeader>Logo</NavigationDrawerHeader>
 *     <NavigationDrawerContent>
 *       <NavigationDrawerItem href="/" icon={<Home />} active>Home</NavigationDrawerItem>
 *     </NavigationDrawerContent>
 *   </>}
 * >
 *   <main>Page content</main>
 * </NavigationDrawerLayout>
 * ```
 */
export interface NavigationDrawerLayoutProps
  extends Omit<NavigationDrawerProviderProps, "children"> {
  children: React.ReactNode
  sidebar: React.ReactNode
}

const NavigationDrawerLayout = ({
  children,
  sidebar,
  ...providerProps
}: NavigationDrawerLayoutProps) => (
  <NavigationDrawerProvider {...providerProps}>
    <div {...stylex.props(navigationDrawerStyles.layout)}>
      <NavigationDrawer>{sidebar}</NavigationDrawer>
      <div {...stylex.props(navigationDrawerStyles.layoutMain)}>
        <div {...stylex.props(navigationDrawerStyles.layoutBar)}>
          <NavigationDrawerToggle />
        </div>
        <div {...stylex.props(navigationDrawerStyles.layoutContent)}>
          {children}
        </div>
      </div>
    </div>
  </NavigationDrawerProvider>
)
NavigationDrawerLayout.displayName = "NavigationDrawerLayout"

export {
  NavigationDrawerProvider,
  NavigationDrawer,
  NavigationDrawerHeader,
  NavigationDrawerContent,
  NavigationDrawerFooter,
  NavigationDrawerToggle,
  NavigationDrawerItem,
  NavigationDrawerGroup,
  NavigationDrawerLayout,
  useNavigationDrawer,
}
