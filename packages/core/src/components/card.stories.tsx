import type { Meta, StoryObj } from "@storybook/react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "./card"
import { Button } from "./button"
import { Input } from "./input"

const meta: Meta<typeof Card> = {
  title: "Components/Card",
  component: Card,
  tags: ["autodocs"],
  argTypes: {
    clickable: {
      control: "boolean",
      description: "Makes the card interactive with hover elevation and cursor pointer.",
    },
    elevation: {
      control: "select",
      options: ["auto", "none", "sm", "md", "lg"],
      description:
        "How the card separates from the page. `auto` (the default) is flat: a hairline, no shadow. `sm`, `md` and `lg` raise it with a soft shadow that grows at each step. `none` is an outline.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
A versatile container component used to group and display content in a visually distinct section with optional elevation and interactivity.

**Sub-components:** \`CardHeader\`, \`CardTitle\`, \`CardDescription\`, \`CardContent\`, \`CardFooter\`

**Import**
\`\`\`tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@eluan/core"
\`\`\`

**Usage**
\`\`\`tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content goes here.</CardContent>
  <CardFooter>Footer actions</CardFooter>
</Card>
\`\`\`
        `,
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: "A basic card with header, title, description, content, and footer sub-components.",
      },
    },
  },
  render: () => (
    <div style={{ width: 350 }}>
      <Card>
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
          <CardDescription>Card Description</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Card Content goes here.</p>
        </CardContent>
        <CardFooter>
          <p>Card Footer</p>
        </CardFooter>
      </Card>
    </div>
  ),
}

export const WithActions: Story = {
  parameters: {
    docs: {
      description: {
        story: "A card containing a form with input fields and action buttons in the footer.",
      },
    },
  },
  render: () => (
    <div style={{ width: 350 }}>
      <Card>
        <CardHeader>
          <CardTitle>Create project</CardTitle>
          <CardDescription>Deploy your new project in one-click.</CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-xs)" }}>
              <label htmlFor="name" style={{ fontSize: "var(--font-size-sm)", fontWeight: 500 }}>
                Name
              </label>
              <Input id="name" placeholder="Name of your project" />
            </div>
          </form>
        </CardContent>
        <CardFooter>
          <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
            <Button variant="secondary">Cancel</Button>
            <Button>Deploy</Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  ),
}

export const Elevations: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Each `elevation` side by side. `auto` is the flat default; `sm`, `md` and `lg` each cast a visibly deeper, still soft shadow (`--elevation-card-sm/md/lg`), in light and dark. `none` is an outline for a drop zone or placeholder.",
      },
    },
  },
  render: () => (
    <div
      style={{
        display: "grid",
        gap: "var(--spacing-3xl)",
        gridTemplateColumns: "repeat(auto-fill, minmax(12rem, 1fr))",
        padding: "var(--spacing-lg)",
      }}
    >
      {(["auto", "sm", "md", "lg", "none"] as const).map((elevation) => (
        <Card key={elevation} elevation={elevation}>
          <CardHeader>
            <CardTitle>{elevation === "auto" ? "Flat" : elevation === "none" ? "Outline" : `Raised ${elevation}`}</CardTitle>
            <CardDescription>elevation="{elevation}"</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Usage resets on the first of the month.</p>
          </CardContent>
        </Card>
      ))}
    </div>
  ),
}

export const Clickable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`clickable` lifts to the `lg` shadow on hover (with a mouse or trackpad) and settles to `md` while pressed. Give a clickable card a role, `tabIndex` and key handling.",
      },
    },
  },
  render: () => (
    <div style={{ width: 300 }}>
      <Card
        clickable
        elevation="sm"
        role="button"
        tabIndex={0}
        aria-label="Open the Q3 roadmap"
      >
        <CardHeader>
          <CardTitle>Q3 roadmap</CardTitle>
          <CardDescription>Updated 2 days ago</CardDescription>
        </CardHeader>
      </Card>
    </div>
  ),
}

export const Simple: Story = {
  parameters: {
    docs: {
      description: {
        story: "A minimal card with only a header and content section, no footer.",
      },
    },
  },
  render: () => (
    <div style={{ width: 350 }}>
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            style={{
              border: "1px solid var(--container-border)",
              borderRadius: "var(--curves-md)",
              display: "flex",
              flexDirection: "column",
              gap: "var(--spacing-xxs)",
              padding: "var(--spacing-md)",
            }}
          >
            <p style={{ fontSize: "var(--font-size-sm)", fontWeight: 500 }}>Push Notifications</p>
            <p style={{ fontSize: "var(--font-size-sm)", color: "var(--container-fg-alt)" }}>
              Send push notifications to device.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  ),
}
