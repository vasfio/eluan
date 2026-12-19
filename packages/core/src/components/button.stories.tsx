import type { Meta, StoryObj } from "@storybook/react"
import { Button } from "./button"
import { Input } from "./input"

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: `Buttons rank from most to least prominent: **default** (the primary action, a solid accent fill) > **secondary** (accent border and text, one colour, on the raised surface) > **tertiary** (a flat, soft accent tint with a faint accent border) > **ghost** (no fill until hovered). **destructive** is a solid deep red, as prominent as default and visibly darker.

Filled and raised buttons share one material: a top-to-bottom sheen over the fill and a light \`0 1px 2px\` drop (\`--elevation-control-solid-sheen\`, \`--elevation-control-sheen\`, \`--elevation-control-solid\`). The filled ones also draw a 1px edge a step darker than the fill, under the sheen (\`--action-primary-border\`, \`--destructive-solid-border\`). Tertiary is never raised: no sheen, no drop, just the tint and its border (\`--action-tertiary-border\`). Every border is inside the box, so a button is exactly as tall as an Input or Select of the same size. Keyboard focus is a 1px ring in the theme's secondary accent (\`--interactive-border-focus\`).

\`outline\` is a deprecated alias of \`secondary\`.`,
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "tertiary", "ghost", "destructive", "link"],
    },
    size: {
      control: "select",
      options: ["default", "sm", "lg", "icon"],
    },
    disabled: {
      control: "boolean",
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: "Button",
    variant: "default",
  },
}

export const Destructive: Story = {
  args: {
    children: "Destructive",
    variant: "destructive",
  },
}

export const Secondary: Story = {
  args: {
    children: "Secondary",
    variant: "secondary",
  },
}

export const Tertiary: Story = {
  args: {
    children: "Tertiary",
    variant: "tertiary",
  },
}

export const Ghost: Story = {
  args: {
    children: "Ghost",
    variant: "ghost",
  },
}

export const Link: Story = {
  args: {
    children: "Link",
    variant: "link",
  },
}

export const Small: Story = {
  args: {
    children: "Small",
    size: "sm",
  },
}

export const Large: Story = {
  args: {
    children: "Large",
    size: "lg",
  },
}

export const Disabled: Story = {
  args: {
    children: "Disabled",
    disabled: true,
  },
}

export const AllVariants: Story = {
  render: () => (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--spacing-sm)",
      }}
    >
      <Button variant="default">Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="tertiary">Tertiary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
}

/** Hover, press (hold the pointer down) and Tab through each variant: the
 * pressed fill always keeps a legible label, and focus is the secondary
 * accent's ring. */
export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--spacing-sm)" }}>
      {(["default", "secondary", "tertiary", "ghost", "destructive"] as const).map((variant) => (
        <div
          key={variant}
          style={{ alignItems: "center", display: "flex", gap: "var(--spacing-sm)" }}
        >
          <Button variant={variant}>{variant}</Button>
          <Button variant={variant} size="sm">
            Small
          </Button>
          <Button variant={variant} disabled>
            Disabled
          </Button>
        </div>
      ))}
    </div>
  ),
}

/** Default and destructive side by side: the red is deeper than the orange
 * accent. The bordered buttons keep their size's height, so
 * the default and large rows line up with an Input of the same size. */
export const DefaultVersusDestructive: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--spacing-md)" }}>
      {(["sm", "default", "lg"] as const).map((size) => (
        <div
          key={size}
          style={{ alignItems: "center", display: "flex", gap: "var(--spacing-sm)" }}
        >
          <Button size={size}>Publish</Button>
          <Button size={size} variant="destructive">
            Delete
          </Button>
          <Button size={size} variant="secondary">
            Save draft
          </Button>
          <Button size={size} variant="tertiary">
            Preview
          </Button>
          {size !== "sm" && (
            <div style={{ width: 160 }}>
              <Input size={size} placeholder="Search" aria-label="Search" />
            </div>
          )}
        </div>
      ))}
    </div>
  ),
}

export const AllSizes: Story = {
  render: () => (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--spacing-sm)",
      }}
    >
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
}
