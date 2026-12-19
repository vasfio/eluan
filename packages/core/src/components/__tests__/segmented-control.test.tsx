import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, it, expect, vi } from "vitest";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "../segmented-control";

// Built on Radix Tabs, so segments render with role="tab".
const TestControl = (
  props: React.ComponentProps<typeof SegmentedControl>
) => (
  <SegmentedControl defaultValue="week" {...props}>
    <SegmentedControlItem value="day">Day</SegmentedControlItem>
    <SegmentedControlItem value="week">Week</SegmentedControlItem>
    <SegmentedControlItem value="month">Month</SegmentedControlItem>
  </SegmentedControl>
);


// jsdom has no layout: give every tab a `tabWidth`-wide box in a row (100px
// unless a test changes it), and the tablist the row's width, so the sliding
// indicator can be measured.
let tabWidth = 100;
function stubTabLayout() {
  tabWidth = 100;
  return vi
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: HTMLElement) {
      const box = (left: number, width: number) =>
        ({
          bottom: 32,
          height: 32,
          left,
          right: left + width,
          top: 0,
          width,
          x: left,
          y: 0,
          toJSON: () => ({}),
        }) as DOMRect;
      if (this.getAttribute("role") === "tab") {
        const tabs = Array.from(
          this.parentElement?.querySelectorAll('[role="tab"]') ?? []
        );
        return box(tabs.indexOf(this) * tabWidth, tabWidth);
      }
      if (this.getAttribute("role") === "tablist") {
        return box(0, this.querySelectorAll('[role="tab"]').length * tabWidth);
      }
      return box(0, 0);
    });
}

// jsdom has no ResizeObserver: a stand-in whose callbacks a test can fire.
function stubResizeObserver() {
  const callbacks: Array<() => void> = [];
  class FakeResizeObserver {
    constructor(callback: () => void) {
      callbacks.push(callback);
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  return () => callbacks.forEach((callback) => callback());
}

describe("SegmentedControl", () => {
  it("renders all segments", () => {
    render(<TestControl />);
    expect(screen.getByRole("tab", { name: "Day" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Week" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Month" })).toBeInTheDocument();
  });

  it("selects the defaultValue segment", () => {
    render(<TestControl />);
    expect(screen.getByRole("tab", { name: "Week" })).toHaveAttribute(
      "data-state",
      "active"
    );
    expect(screen.getByRole("tab", { name: "Day" })).toHaveAttribute(
      "data-state",
      "inactive"
    );
  });

  it("changes selection on click", async () => {
    const handler = vi.fn();
    render(<TestControl onValueChange={handler} />);
    const month = screen.getByRole("tab", { name: "Month" });
    await userEvent.click(month);
    expect(handler).toHaveBeenCalledWith("month");
    expect(month).toHaveAttribute("data-state", "active");
    expect(screen.getByRole("tab", { name: "Week" })).toHaveAttribute(
      "data-state",
      "inactive"
    );
  });

  it("does not select a disabled segment", async () => {
    const handler = vi.fn();
    render(
      <SegmentedControl defaultValue="standard" onValueChange={handler}>
        <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
        <SegmentedControlItem value="express" disabled>
          Express
        </SegmentedControlItem>
      </SegmentedControl>
    );
    const express = screen.getByRole("tab", { name: "Express" });
    expect(express).toBeDisabled();
    await userEvent.click(express);
    expect(handler).not.toHaveBeenCalled();
    expect(express).toHaveAttribute("data-state", "inactive");
  });

  it("disables every segment when the root is disabled", () => {
    render(<TestControl disabled />);
    expect(screen.getByRole("tab", { name: "Day" })).toBeDisabled();
    expect(screen.getByRole("tab", { name: "Week" })).toBeDisabled();
    expect(screen.getByRole("tab", { name: "Month" })).toBeDisabled();
  });

  describe("sliding indicator", () => {
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    const indicator = () =>
      document.querySelector<HTMLElement>("[data-segmented-control-indicator]");

    it("is not drawn until it can be measured", () => {
      render(<TestControl />);
      expect(indicator()).toBeNull();
    });

    // Placed by its edges against the track: left, right, top and height.
    const edges = () => {
      const { left, right, top, height } = indicator()!.style;
      return { left, right, top, height };
    };

    it("sits on the selected segment and follows a click", async () => {
      stubTabLayout();
      render(<TestControl />);
      // defaultValue "week" is the second of three 100px segments.
      expect(edges()).toEqual({ left: "100px", right: "100px", top: "0px", height: "32px" });

      await userEvent.click(screen.getByRole("tab", { name: "Month" }));
      await waitFor(() => expect(indicator()!.style.left).toBe("200px"));
      expect(indicator()!.style.right).toBe("0px");
    });

    it("follows a controlled value", async () => {
      stubTabLayout();
      const { rerender } = render(<TestControl value="day" />);
      expect(indicator()!.style.left).toBe("0px");
      expect(indicator()!.style.right).toBe("200px");
      rerender(<TestControl value="month" />);
      await waitFor(() => expect(indicator()!.style.left).toBe("200px"));
      expect(indicator()!.style.right).toBe("0px");
    });

    it("doesn't animate where it first appears", () => {
      stubTabLayout();
      render(<TestControl />);
      expect(indicator()).not.toHaveAttribute("data-direction");
    });

    it("travels forward to a segment on the right and back to one on the left", async () => {
      stubTabLayout();
      render(<TestControl />);
      await userEvent.click(screen.getByRole("tab", { name: "Month" }));
      await waitFor(() =>
        expect(indicator()).toHaveAttribute("data-direction", "forward")
      );
      await userEvent.click(screen.getByRole("tab", { name: "Day" }));
      await waitFor(() =>
        expect(indicator()).toHaveAttribute("data-direction", "back")
      );
      expect(edges()).toEqual({ left: "0px", right: "200px", top: "0px", height: "32px" });
    });

    it("jumps to a new size without animating when only sizes change", async () => {
      const resize = stubResizeObserver();
      stubTabLayout();
      render(<TestControl />);
      await userEvent.click(screen.getByRole("tab", { name: "Month" }));
      await waitFor(() =>
        expect(indicator()).toHaveAttribute("data-direction", "forward")
      );
      const animatedClass = indicator()!.className;

      // The segments grow (a font load, density, a wider container).
      tabWidth = 120;
      act(() => resize());
      await waitFor(() => expect(indicator()!.style.left).toBe("240px"));
      expect(indicator()).not.toHaveAttribute("data-direction");
      expect(indicator()!.style.right).toBe("0px");
      // The resting recipe, not the bubble.
      expect(indicator()!.className).not.toBe(animatedClass);
    });

    it("works full width and small", () => {
      stubTabLayout();
      render(<TestControl fullWidth size="sm" />);
      expect(indicator()).not.toBeNull();
    });

    it("draws and travels in the subtle variant too", async () => {
      stubTabLayout();
      render(<TestControl variant="subtle" />);
      expect(indicator()).not.toBeNull();
      const restingClass = indicator()!.className;
      await userEvent.click(screen.getByRole("tab", { name: "Month" }));
      await waitFor(() =>
        expect(indicator()).toHaveAttribute("data-direction", "forward")
      );
      expect(indicator()!.style.left).toBe("200px");
      // The bubble recipe times the flight, as in the default variant.
      expect(indicator()!.className).not.toBe(restingClass);
    });

    it("styles the subtle indicator apart from the default chip", () => {
      stubTabLayout();
      const { unmount } = render(<TestControl />);
      const defaultClass = indicator()!.className;
      unmount();
      render(<TestControl variant="subtle" />);
      expect(indicator()!.className).not.toBe(defaultClass);
    });
  });

  describe("variant", () => {
    it("marks the track with its variant, default when unset", () => {
      const { unmount } = render(<TestControl />);
      expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "default");
      unmount();
      render(<TestControl variant="subtle" />);
      expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "subtle");
    });

    it("selects the same way when subtle", async () => {
      const handler = vi.fn();
      render(<TestControl variant="subtle" onValueChange={handler} />);
      await userEvent.click(screen.getByRole("tab", { name: "Day" }));
      expect(handler).toHaveBeenCalledWith("day");
      expect(screen.getByRole("tab", { name: "Day" })).toHaveAttribute("data-state", "active");
    });
  });
});
