import type { Meta, StoryObj } from "@storybook/react"
import { Slider } from "./slider"

const meta: Meta<typeof Slider> = {
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: `
An input control for selecting a numeric value or range from a bounded interval by dragging a thumb along a track.

The track is a sunken well; the filled range is a raised chip that runs to the thumb, and the thumb is the chip's rounded end with a grip line. \`showValue\` adds an inverse value badge under each thumb and the minimum and maximum at the ends.

**Import**
\`\`\`tsx
import { Slider } from "@eluan/core"
\`\`\`

**Usage**
\`\`\`tsx
<Slider defaultValue={[50]} max={100} step={1} showValue />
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
        story: "Basic single-thumb slider with a default value of 50.",
      },
    },
  },
  render: () => (
    <div style={{ width: "60%" }}>
      <Slider defaultValue={[50]} max={100} step={1} />
    </div>
  ),
}

export const Range: Story = {
  parameters: {
    docs: {
      description: {
        story: "Range slider with two thumbs for selecting a value range. Pass an array with two values to `defaultValue`.",
      },
    },
  },
  render: () => (
    <div style={{ width: "60%" }}>
      <Slider defaultValue={[25, 75]} max={100} step={1} />
    </div>
  ),
}

export const WithSteps: Story = {
  parameters: {
    docs: {
      description: {
        story: "Slider with a larger `step` value of 10, snapping the thumb to discrete increments.",
      },
    },
  },
  render: () => (
    <div style={{ width: "60%" }}>
      <Slider defaultValue={[50]} max={100} step={10} />
    </div>
  ),
}

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story: "Disabled slider that cannot be interacted with.",
      },
    },
  },
  render: () => (
    <div style={{ width: "60%" }}>
      <Slider defaultValue={[50]} max={100} step={1} disabled />
    </div>
  ),
}

export const WithValue: Story = {
  parameters: {
    docs: {
      description: {
        story: "`showValue` prints each thumb's value in an inverse badge under it, with the minimum and maximum at the ends. The badges are hidden from assistive technology; the thumb announces its own value.",
      },
    },
  },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2xl)", width: "60%" }}>
      <Slider defaultValue={[40]} max={100} step={1} showValue />
      <Slider
        defaultValue={[25, 75]}
        max={100}
        step={1}
        showValue
        formatValue={(value) => `$${value}`}
      />
    </div>
  ),
}

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story: "`size=\"sm\"` takes the small control height for dense layouts.",
      },
    },
  },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2xl)", width: "60%" }}>
      <Slider size="sm" defaultValue={[30]} showValue />
      <Slider defaultValue={[30]} showValue />
    </div>
  ),
}
