import * as stylex from "@stylexjs/stylex";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";

describe("Popover", () => {
  const TestPopover = () => (
    <Popover>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent>Popover content</PopoverContent>
    </Popover>
  );

  it("renders trigger", () => {
    render(<TestPopover />);
    expect(screen.getByText("Open")).toBeInTheDocument();
  });

  it("content hidden by default", () => {
    render(<TestPopover />);
    expect(screen.queryByText("Popover content")).not.toBeInTheDocument();
  });

  it("shows content on trigger click", async () => {
    render(<TestPopover />);
    await userEvent.click(screen.getByText("Open"));
    expect(screen.getByText("Popover content")).toBeInTheDocument();
  });

  it("closes on second click", async () => {
    render(<TestPopover />);
    await userEvent.click(screen.getByText("Open"));
    await userEvent.click(screen.getByText("Open"));
    expect(screen.queryByText("Popover content")).not.toBeInTheDocument();
  });
});

// StyleX is atomic: an element carries a declaration exactly when it carries
// that declaration's class.
const probe = stylex.create({
  fit: {
    maxHeight: "var(--radix-popover-content-available-height)",
    overflowY: "auto",
  },
});
const fitClasses = (stylex.props(probe.fit).className ?? "").split(" ").filter(Boolean);

describe("Popover viewport fit", () => {
  it.each(["default", "calendar", "calendarSingle", "matchTrigger"] as const)(
    "caps the %s layout at the available height and scrolls past it",
    (layout) => {
      render(
        <Popover open>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent layout={layout}>Popover content</PopoverContent>
        </Popover>
      );
      const content = screen.getByText("Popover content");
      expect(fitClasses).toHaveLength(2);
      for (const cls of fitClasses) expect(content).toHaveClass(cls);
    }
  );
});
