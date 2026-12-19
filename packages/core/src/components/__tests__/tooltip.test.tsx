import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipGroup,
  TooltipGroupItem,
} from "../tooltip";
import * as core from "../../index";

const TestTooltip = () => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger>Hover me</TooltipTrigger>
      <TooltipContent>Helpful tooltip</TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

describe("Tooltip", () => {
  it("renders the trigger", () => {
    render(<TestTooltip />);
    expect(screen.getByText("Hover me")).toBeInTheDocument();
  });

  // Tooltip's hover-and-delay flow doesn't run reliably under happy-dom —
  // it relies on real `pointerenter` event timing and Radix's portal +
  // delay-open timers. We assert the structure is mounted instead.
  it("trigger renders with the tooltip wired up", () => {
    render(<TestTooltip />);
    const trigger = screen.getByText("Hover me");
    expect(trigger).toHaveAttribute("data-state");
  });
});

const Toolbar = () => (
  <TooltipGroup>
    <TooltipGroupItem label="Bold">
      <button type="button">B</button>
    </TooltipGroupItem>
    <TooltipGroupItem label="Insert table of contents">
      <button type="button">T</button>
    </TooltipGroupItem>
  </TooltipGroup>
)

// happy-dom has no layout or animation events, so these check the wiring,
// not the motion.
describe("TooltipGroup", () => {
  it("is exported from the package next to Tooltip", () => {
    expect(core.TooltipGroup).toBe(TooltipGroup);
    expect(core.TooltipGroupItem).toBe(TooltipGroupItem);
  });

  it("times its travel with the shared motion recipes, not its own values", () => {
    const code = readFileSync(join(__dirname, "../tooltip.tsx"), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    expect(code).toContain("motionTravel[");
    expect(code).not.toMatch(/--motion-|--duration-|--ease-|\d+ms\b|cubic-bezier/);
  });

  it("stays inverse: the bubble wears TooltipContent's --container-bg-inverse / --container-fg-inverse", () => {
    const source = readFileSync(join(__dirname, "../tooltip.tsx"), "utf8");
    expect(source).toContain("stylex.props(styles.content, groupStyles.measurer)");
    expect(source).toMatch(/styles\.content,\s*groupStyles\.bubble/);
    expect(source).toContain('backgroundColor: "var(--container-bg-inverse)"');
    expect(source).toContain('color: "var(--container-fg-inverse)"');
  });

  it("opens on keyboard focus and describes the trigger", () => {
    render(<Toolbar />)
    const bold = screen.getByText("B")
    act(() => {
      fireEvent.focus(bold)
    })
    const bubble = screen.getByRole("tooltip")
    expect(bubble).toHaveTextContent("Bold")
    expect(bubble).toHaveAttribute("data-state", "instant-open")
    expect(bold).toHaveAttribute("aria-describedby", bubble.id)
  })

  it("moves the same bubble to the neighbour without unmounting it", () => {
    render(<Toolbar />)
    const bold = screen.getByText("B")
    const toc = screen.getByText("T")
    act(() => {
      fireEvent.focus(bold)
    })
    const bubble = screen.getByRole("tooltip")
    act(() => {
      fireEvent.blur(bold, { relatedTarget: toc })
      fireEvent.focus(toc)
    })
    expect(screen.getByRole("tooltip")).toBe(bubble)
    expect(bubble).toHaveAttribute("data-travel")
    expect(bubble).toHaveAttribute("data-state", "instant-open")
    expect(toc).toHaveAttribute("aria-describedby", bubble.id)
    expect(bold).not.toHaveAttribute("aria-describedby")
  })

  it("closes on Escape", () => {
    render(<Toolbar />)
    const bold = screen.getByText("B")
    act(() => {
      fireEvent.focus(bold)
    })
    const bubble = screen.getByRole("tooltip")
    act(() => {
      fireEvent.keyDown(document, { key: "Escape" })
    })
    // Plays the tip exit, then unmounts on animationend.
    expect(bubble).toHaveAttribute("data-state", "closed")
    expect(bold).not.toHaveAttribute("aria-describedby")
    act(() => {
      fireEvent.animationEnd(bubble)
    })
    expect(screen.queryByRole("tooltip")).toBeNull()
  })
})
