import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import type { Meta, StoryObj } from "@storybook/react"
import {
  Bold,
  Calendar,
  Code,
  Home,
  Inbox,
  Italic,
  Keyboard,
  Link,
  ListTree,
  Settings,
  Underline,
  Users,
} from "lucide-react"

import { PortalContainerProvider } from "../providers/portal-container"
import {
  Tooltip,
  TooltipContent,
  TooltipGroup,
  TooltipGroupItem,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip"
import { Button } from "./button"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import { Typography } from "./typography"

const meta: Meta<typeof Tooltip> = {
  title: "Components/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: `
A popup that displays additional information when hovering over or focusing on a trigger element.

**Import**
\`\`\`tsx
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@eluan/core"
\`\`\`

**Usage**
\`\`\`tsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger>Hover me</TooltipTrigger>
    <TooltipContent>Tooltip text</TooltipContent>
  </Tooltip>
</TooltipProvider>
\`\`\`

**TooltipGroup.** For a row (or rail) of icon buttons, wrap them in \`TooltipGroup\` and each trigger in \`TooltipGroupItem\`: they share one tooltip that travels and resizes between triggers instead of closing and reopening. The first tip waits 400ms and pops like a normal Tooltip; leaving the group closes it with the normal exit. It needs no \`TooltipProvider\`.

\`\`\`tsx
<TooltipGroup side="top">
  <TooltipGroupItem label="Bold"><Button size="icon" variant="ghost" aria-label="Bold">…</Button></TooltipGroupItem>
  <TooltipGroupItem label="Italic"><Button size="icon" variant="ghost" aria-label="Italic">…</Button></TooltipGroupItem>
</TooltipGroup>
\`\`\`
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div
      style={{
        padding: "var(--spacing-4xl) var(--spacing-xl) var(--spacing-xl)",
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost">Hover me</Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Add to library</p>
        </TooltipContent>
      </Tooltip>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "Basic tooltip that appears on hover with default positioning.",
      },
    },
  },
}

export const Positions: Story = {
  parameters: {
    docs: {
      description: {
        story: "Demonstrates all four tooltip placement options using the `side` prop: top, right, bottom, and left.",
      },
    },
  },
  render: () => (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: "var(--spacing-lg)",
        padding: "var(--spacing-4xl)",
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost">Top</Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          <p>Tooltip on top</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost">Right</Button>
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>Tooltip on right</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost">Bottom</Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Tooltip on bottom</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost">Left</Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>Tooltip on left</p>
        </TooltipContent>
      </Tooltip>
    </div>
  ),
}

export const WithIcon: Story = {
  parameters: {
    docs: {
      description: {
        story: "Tooltip attached to an icon button, useful for providing accessible labels on icon-only controls.",
      },
    },
  },
  render: () => (
    <div
      style={{
        padding: "var(--spacing-4xl) var(--spacing-xl) var(--spacing-xl)",
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon">
            <span style={{ fontSize: "var(--font-size-lg)" }}>?</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Need help? Click for more info.</p>
        </TooltipContent>
      </Tooltip>
    </div>
  ),
}

// --------------------------------------------
// TooltipGroup: one shared tooltip for a row of icon buttons
// --------------------------------------------
// Each story frames itself with a Motion control that sets data-motion on
// the story root; the bubble portals into that root, so it follows it.

type MotionSetting = "system" | "reduced" | "none"

const groupStyles = stylex.create({
  page: {
    backgroundColor: "var(--backgrounds-page)",
    color: "var(--container-fg)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-2xl)",
    minHeight: "100vh",
    padding: "var(--spacing-2xl)",
  },
  bar: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: "var(--spacing-lg)",
    justifyContent: "space-between",
  },
  field: {
    alignItems: "center",
    display: "flex",
    gap: "var(--spacing-md)",
  },
  stage: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: "var(--spacing-3xl)",
    justifyContent: "center",
    paddingBlock: "var(--spacing-4xl)",
  },
  column: {
    alignItems: "center",
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-md)",
  },
  toolbar: {
    backgroundColor: "var(--container-bg)",
    borderColor: "var(--container-border)",
    borderRadius: "var(--curves-container)",
    borderStyle: "solid",
    borderWidth: 1,
    display: "flex",
    gap: "var(--spacing-xs)",
    padding: "var(--spacing-xs)",
  },
  rail: {
    flexDirection: "column",
  },
})

// --------------------------------------------
// Page frame with the data-motion control
// --------------------------------------------

function Frame({
  title,
  lead,
  initialMotion = "system",
  children,
}: {
  title: string
  lead: string
  initialMotion?: MotionSetting
  children: React.ReactNode
}) {
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null)
  const [setting, setSetting] = React.useState<MotionSetting>(initialMotion)
  return (
    <div
      ref={setRoot}
      data-motion={setting === "system" ? undefined : setting}
      {...stylex.props(groupStyles.page)}
    >
      {/* The bubble portals into the story root, so it follows its data-motion. */}
      <PortalContainerProvider container={root}>
        <div {...stylex.props(groupStyles.bar)}>
          <div>
            <Typography variant="title" as="h1" size="xl">
              {title}
            </Typography>
            <Typography variant="body" size="sm" tone="muted">
              {lead}
            </Typography>
          </div>
          <div {...stylex.props(groupStyles.field)}>
            <Typography variant="label" as="span" size="sm">
              Motion
            </Typography>
            <SegmentedControl
              size="sm"
              value={setting}
              onValueChange={(value) => setSetting(value as MotionSetting)}
            >
              <SegmentedControlItem value="system">System</SegmentedControlItem>
              <SegmentedControlItem value="reduced">Reduced</SegmentedControlItem>
              <SegmentedControlItem value="none">None</SegmentedControlItem>
            </SegmentedControl>
          </div>
        </div>
        <div {...stylex.props(groupStyles.stage)}>{children}</div>
      </PortalContainerProvider>
    </div>
  )
}

// --------------------------------------------
// Content
// --------------------------------------------

// Labels of clearly different lengths, so the bubble has to resize.
const EDITOR_TOOLS = [
  { icon: Bold, label: "Bold" },
  { icon: Italic, label: "Italic" },
  { icon: Underline, label: "Underline" },
  { icon: Link, label: "Insert link" },
  { icon: Code, label: "Code" },
  { icon: ListTree, label: "Insert table of contents" },
] as const

const RAIL_ITEMS = [
  { icon: Home, label: "Home" },
  { icon: Inbox, label: "Inbox" },
  { icon: Calendar, label: "Calendar" },
  { icon: Users, label: "Shared with me" },
  { icon: Keyboard, label: "Keyboard shortcuts" },
  { icon: Settings, label: "Settings" },
] as const

function GroupedToolbar() {
  return (
    <TooltipGroup side="top">
      <div role="toolbar" aria-label="Formatting" {...stylex.props(groupStyles.toolbar)}>
        {EDITOR_TOOLS.map(({ icon: Icon, label }) => (
          <TooltipGroupItem key={label} label={label}>
            <Button size="icon" variant="ghost" aria-label={label}>
              <Icon />
            </Button>
          </TooltipGroupItem>
        ))}
      </div>
    </TooltipGroup>
  )
}

function StandaloneToolbar() {
  return (
    <TooltipProvider>
      <div role="toolbar" aria-label="Formatting" {...stylex.props(groupStyles.toolbar)}>
        {EDITOR_TOOLS.map(({ icon: Icon, label }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button size="icon" variant="ghost" aria-label={label}>
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}

// --------------------------------------------
// Stories
// --------------------------------------------

export const GroupToolbar: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <Frame
      title="Toolbar"
      lead="Hover one button, wait for the tip, then sweep along the bar. Tab through it too."
    >
      <GroupedToolbar />
    </Frame>
  ),
}

export const GroupVerticalRail: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <Frame
      title="Vertical rail"
      lead='side="right": the bubble travels down and up, leading with the edge in the direction of travel.'
    >
      <TooltipGroup side="right">
        <nav aria-label="Main" {...stylex.props(groupStyles.toolbar, groupStyles.rail)}>
          {RAIL_ITEMS.map(({ icon: Icon, label }) => (
            <TooltipGroupItem key={label} label={label}>
              <Button size="icon" variant="ghost" aria-label={label}>
                <Icon />
              </Button>
            </TooltipGroupItem>
          ))}
        </nav>
      </TooltipGroup>
    </Frame>
  ),
}

export const GroupComparison: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <Frame
      title="Tooltip vs TooltipGroup"
      lead="Left: standalone Tooltips (each its own surface, instant hand-off). Right: one shared bubble."
    >
      <div {...stylex.props(groupStyles.column)}>
        <Typography variant="label" as="span" size="sm" tone="muted">
          Tooltip
        </Typography>
        <StandaloneToolbar />
      </div>
      <div {...stylex.props(groupStyles.column)}>
        <Typography variant="label" as="span" size="sm" tone="muted">
          TooltipGroup
        </Typography>
        <GroupedToolbar />
      </div>
    </Frame>
  ),
}

export const GroupReducedMotion: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <Frame
      title="Reduced motion"
      lead="Starts on data-motion=reduced: the bubble jumps to the next trigger and the label only fades."
      initialMotion="reduced"
    >
      <GroupedToolbar />
    </Frame>
  ),
}
