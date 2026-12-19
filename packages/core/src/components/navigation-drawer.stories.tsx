import React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { expect, userEvent, waitFor, within } from "@storybook/test"
import {
  NavigationDrawer,
  NavigationDrawerLayout,
  NavigationDrawerHeader,
  NavigationDrawerContent,
  NavigationDrawerFooter,
  NavigationDrawerItem,
  NavigationDrawerGroup,
} from "./navigation-drawer"
import { Home, Settings, Users, FileText, HelpCircle, LogOut } from "lucide-react"

const meta: Meta<typeof NavigationDrawer> = {
  title: "Components/Navigation Drawer",
  component: NavigationDrawer,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: `
A collapsible sidebar navigation drawer with support for grouped items, active states, icons, and a mobile-responsive sheet variant.

Use \`NavigationDrawerLayout\` to render the sidebar next to your page content. It manages the provider and places the collapse/expand toggle (a sidebar open/close icon) in a bar above the content — outside the sidebar — so it stays visible in both states.

Collapsed to its icon rail, the drawer shows \`NavigationDrawerHeader\`'s \`collapsedMark\` (a logomark) in place of the full brand, and each group heading after the first becomes a thin separator line. The sidebar fills the height of the layout's parent, so give that parent a bounded height.

Below 768px the sidebar becomes a sheet behind a menu button. Clicking a \`NavigationDrawerItem\` closes it — including when the click is handled by a client-side router — and \`mobileOpen\` / \`onMobileOpenChange\` control it from outside. Pass a router link with \`asChild\`; the icon and label render inside it.

\`\`\`tsx
<NavigationDrawerItem asChild icon={<Home />} active={pathname === "/"}>
  <Link href="/">Dashboard</Link>
</NavigationDrawerItem>
\`\`\`

**Import**
\`\`\`tsx
import {
  NavigationDrawerLayout,
  NavigationDrawerHeader,
  NavigationDrawerContent,
  NavigationDrawerFooter,
  NavigationDrawerItem,
  NavigationDrawerGroup,
} from "@eluan/core"
\`\`\`

**Usage**
\`\`\`tsx
<div style={{ height: 480 }}>
  <NavigationDrawerLayout
    sidebar={
      <>
        <NavigationDrawerHeader collapsedMark={<Logomark />}>
          <Logomark /> My App
        </NavigationDrawerHeader>
        <NavigationDrawerContent>
          <NavigationDrawerGroup>
            <NavigationDrawerItem href="#" icon={<Home />} active>Dashboard</NavigationDrawerItem>
          </NavigationDrawerGroup>
        </NavigationDrawerContent>
      </>
    }
  >
    <main>Page content</main>
  </NavigationDrawerLayout>
</div>
\`\`\`
        `,
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

// Bounded wrapper so the layout has a height to fill; the border makes the
// sidebar's full-height fill visible.
const wrapperStyle: React.CSSProperties = {
  height: "480px",
  border: "1px solid var(--container-border)",
  borderRadius: "var(--curves-md)",
  overflow: "hidden",
}

const brandStyle: React.CSSProperties = {
  fontWeight: 600,
  color: "var(--container-fg)",
}

// The Eluan logomark (from the docs site's logo), stroked in the theme's
// primary accent rather than a fixed orange so it follows custom themes.
const EluanLogomark = ({ size = 22, title }: { size?: number; title?: string }) => (
  <svg
    width={(size * 437) / 503}
    height={size}
    viewBox="0 0 437 503"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role={title ? "img" : undefined}
    aria-label={title}
    aria-hidden={title ? undefined : true}
  >
    <g transform="translate(218.5 251.5) scale(0.97) translate(-218.5 -251.5)">
      <path
        d="M218.551 501.5L2.04468 376.5V126.5L218.551 1.5L435.057 126.5V376.5L218.551 501.5ZM218.551 1.5L218.303 208.73M218.551 501.5L218.007 251.404M218.303 208.73L434.81 333.73L218.303 458.73L1.79712 333.73L218.303 208.73ZM218.007 251.404L1.50024 126.404M218.007 251.404L434.513 126.404M218.303 160.312L434.81 285.312L218.303 410.312L1.79712 285.312L218.303 160.312ZM218.303 108.666L434.81 233.666L218.303 358.666L1.79712 233.666L218.303 108.666ZM218.303 54.7595L434.81 179.76L218.303 304.76L1.79712 179.76L218.303 54.7595Z"
        stroke="var(--action-primary-bg)"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
)

// Expanded: the logomark beside the product name. Collapsed: the logomark
// alone, through NavigationDrawerHeader's `collapsedMark`.
const Brand = ({ name = "Eluan" }: { name?: string }) => (
  <span style={{ alignItems: "center", display: "inline-flex", gap: "var(--spacing-sm)" }}>
    <EluanLogomark />
    <span style={brandStyle}>{name}</span>
  </span>
)

const BrandHeader = ({ name }: { name?: string }) => (
  <NavigationDrawerHeader collapsedMark={<EluanLogomark title={name ?? "Eluan"} />}>
    <Brand name={name} />
  </NavigationDrawerHeader>
)

const PageContent = ({
  title,
  description = "Toggle the sidebar with the control above. It collapses to icons and expands back to full labels.",
}: {
  title: string
  description?: string
}) => (
  <div style={{ padding: "var(--spacing-lg)" }}>
    <h1
      style={{
        margin: 0,
        fontSize: "var(--font-size-base)",
        fontWeight: 600,
        color: "var(--container-fg)",
      }}
    >
      {title}
    </h1>
    <p style={{ color: "var(--container-fg-alt)" }}>{description}</p>
  </div>
)

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "A full navigation drawer with header, navigation items, and footer actions. The collapse toggle sits in the bar above the content, outside the sidebar.",
      },
    },
  },
  render: () => (
    <div style={wrapperStyle}>
      <NavigationDrawerLayout
        sidebar={
          <>
            <BrandHeader />
            <NavigationDrawerContent>
              <NavigationDrawerGroup>
                <NavigationDrawerItem href="#" icon={<Home />} active>
                  Dashboard
                </NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<Users />}>Users</NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<FileText />}>
                  Documents
                </NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<Settings />}>
                  Settings
                </NavigationDrawerItem>
              </NavigationDrawerGroup>
            </NavigationDrawerContent>
            <NavigationDrawerFooter>
              <NavigationDrawerItem href="#" icon={<HelpCircle />}>Help</NavigationDrawerItem>
              <NavigationDrawerItem href="#" icon={<LogOut />}>Logout</NavigationDrawerItem>
            </NavigationDrawerFooter>
          </>
        }
      >
        <PageContent title="Dashboard" />
      </NavigationDrawerLayout>
    </div>
  ),
}

export const WithGroups: Story = {
  parameters: {
    docs: {
      description: {
        story: "Navigation items organized into labeled groups (Main, Management). Collapse the drawer and each heading after the first becomes a hairline separator across the icon rail.",
      },
    },
  },
  render: () => (
    <div style={wrapperStyle}>
      <NavigationDrawerLayout
        sidebar={
          <>
            <BrandHeader />
            <NavigationDrawerContent>
              <NavigationDrawerGroup label="Main">
                <NavigationDrawerItem href="#" icon={<Home />} active>
                  Home
                </NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<Users />}>Team</NavigationDrawerItem>
              </NavigationDrawerGroup>
              <NavigationDrawerGroup label="Management">
                <NavigationDrawerItem href="#" icon={<FileText />}>
                  Projects
                </NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<Settings />}>
                  Settings
                </NavigationDrawerItem>
              </NavigationDrawerGroup>
            </NavigationDrawerContent>
          </>
        }
      >
        <PageContent title="Team" />
      </NavigationDrawerLayout>
    </div>
  ),
}

export const Collapsed: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Navigation drawer starting in its collapsed, icon-only state. Each icon button has equal space on both sides, and the header shows the compact logomark passed as `collapsedMark` in place of the full brand. Use the sidebar toggle above the content to expand it.",
      },
    },
  },
  render: () => (
    <div style={wrapperStyle}>
      <NavigationDrawerLayout
        defaultCollapsed
        sidebar={
          <>
            <BrandHeader />
            <NavigationDrawerContent>
              <NavigationDrawerGroup>
                <NavigationDrawerItem href="#" icon={<Home />} active>
                  Dashboard
                </NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<Users />}>Users</NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<FileText />}>
                  Documents
                </NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<Settings />}>
                  Settings
                </NavigationDrawerItem>
              </NavigationDrawerGroup>
            </NavigationDrawerContent>
          </>
        }
      >
        <PageContent title="Dashboard" />
      </NavigationDrawerLayout>
    </div>
  ),
}

export const CollapsedWithGroups: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Collapsed with labelled groups: each group heading after the first draws as a thin separator, so the sections still read apart on the icon rail. The headings stay in the page for screen readers.",
      },
    },
  },
  render: () => (
    <div style={wrapperStyle}>
      <NavigationDrawerLayout
        defaultCollapsed
        sidebar={
          <>
            <BrandHeader />
            <NavigationDrawerContent>
              <NavigationDrawerGroup label="Overview">
                <NavigationDrawerItem href="#" icon={<Home />} active>
                  Dashboard
                </NavigationDrawerItem>
              </NavigationDrawerGroup>
              <NavigationDrawerGroup label="Content">
                <NavigationDrawerItem href="#" icon={<FileText />}>Documents</NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<Users />}>Team</NavigationDrawerItem>
              </NavigationDrawerGroup>
              <NavigationDrawerGroup label="Settings">
                <NavigationDrawerItem href="#" icon={<Settings />}>Preferences</NavigationDrawerItem>
                <NavigationDrawerItem href="#" icon={<HelpCircle />}>Help</NavigationDrawerItem>
              </NavigationDrawerGroup>
            </NavigationDrawerContent>
          </>
        }
      >
        <PageContent title="Dashboard" />
      </NavigationDrawerLayout>
    </div>
  ),
}

const mobilePages = [
  { label: "Dashboard", icon: <Home /> },
  { label: "Users", icon: <Users /> },
  { label: "Documents", icon: <FileText /> },
  { label: "Settings", icon: <Settings /> },
]

// Stands in for a client-side router: each item prevents the native
// navigation and swaps the page in state, the way next/link or
// router.push() would.
const MobileNavigationDemo = () => {
  const [page, setPage] = React.useState("Dashboard")

  return (
    <div style={wrapperStyle}>
      <NavigationDrawerLayout
        sidebar={
          <>
            <BrandHeader />
            <NavigationDrawerContent>
              <NavigationDrawerGroup>
                {mobilePages.map(({ label, icon }) => (
                  <NavigationDrawerItem
                    key={label}
                    href={`#${label.toLowerCase()}`}
                    icon={icon}
                    active={page === label}
                    onClick={(event) => {
                      event.preventDefault()
                      setPage(label)
                    }}
                  >
                    {label}
                  </NavigationDrawerItem>
                ))}
              </NavigationDrawerGroup>
            </NavigationDrawerContent>
          </>
        }
      >
        <PageContent
          title={page}
          description="Open the menu and pick a page. The drawer closes as soon as you choose one."
        />
      </NavigationDrawerLayout>
    </div>
  )
}

export const Mobile: Story = {
  parameters: {
    viewport: { defaultViewport: "mobile1" },
    docs: {
      description: {
        story:
          "Below 768px the drawer becomes a sheet behind a menu button. Clicking an item closes the sheet, even though each item here prevents the native navigation and routes in state instead. View this story on its own (at a phone viewport) to see the mobile sheet; the interaction test opens it, picks Users, and checks that it closed.",
      },
    },
  },
  render: () => <MobileNavigationDemo />,
  play: async ({ canvasElement }) => {
    // The sheet portals to <body>, outside the story canvas.
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(await page.findByRole("button", { name: "Open navigation" }))
    await userEvent.click(await page.findByRole("link", { name: "Users" }))

    await waitFor(() => expect(page.queryByRole("dialog")).not.toBeInTheDocument())
    await expect(page.getByRole("heading", { name: "Users" })).toBeInTheDocument()
  },
}
