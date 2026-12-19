import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Slider } from "../slider";

describe("Slider", () => {
  it("renders a slider", () => {
    render(<Slider defaultValue={[50]} />);
    expect(screen.getByRole("slider")).toBeInTheDocument();
  });

  it("reflects the default value", () => {
    render(<Slider defaultValue={[30]} min={0} max={100} />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "30");
  });

  it("is marked as disabled when disabled prop is set", () => {
    render(<Slider disabled defaultValue={[50]} />);
    // Radix exposes disabled via `data-disabled` on the slider thumb (it's
    // a span, not a native input — `toBeDisabled()` doesn't apply).
    expect(screen.getByRole("slider")).toHaveAttribute("data-disabled");
  });

  it("does not forward className overrides", () => {
    const { container } = render(<Slider defaultValue={[50]} {...({ className: "custom" } as never)} />);
    expect(container.firstChild).not.toHaveClass("custom");
  });

  it("shows no value badges or bounds by default", () => {
    render(<Slider defaultValue={[40]} />);
    expect(screen.queryByText("40")).not.toBeInTheDocument();
    expect(screen.queryByText("100")).not.toBeInTheDocument();
  });

  it("prints the value under the thumb and the bounds with showValue", () => {
    render(<Slider defaultValue={[40]} min={0} max={200} showValue />);
    const badge = screen.getByText("40");
    expect(badge).toHaveAttribute("aria-hidden", "true");
    // The badge sits in the thumb, so it moves with it.
    expect(screen.getByRole("slider")).toContainElement(badge);
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("200")).toBeInTheDocument();
  });

  it("renders one badge per thumb and formats them", () => {
    render(
      <Slider defaultValue={[25, 75]} showValue formatValue={(v) => "USD " + v} />
    );
    expect(screen.getAllByRole("slider")).toHaveLength(2);
    expect(screen.getByText("USD 25")).toBeInTheDocument();
    expect(screen.getByText("USD 75")).toBeInTheDocument();
    expect(screen.getByText("USD 0")).toBeInTheDocument();
    expect(screen.getByText("USD 100")).toBeInTheDocument();
  });

  it("updates an uncontrolled badge as the value changes", async () => {
    const onValueChange = vi.fn();
    render(<Slider defaultValue={[40]} showValue onValueChange={onValueChange} />);
    screen.getByRole("slider").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith([41]);
    expect(screen.getByText("41")).toBeInTheDocument();
  });

  it("prints a controlled value", () => {
    const { rerender } = render(<Slider value={[10]} showValue />);
    expect(screen.getByText("10")).toBeInTheDocument();
    rerender(<Slider value={[60]} showValue />);
    expect(screen.getByText("60")).toBeInTheDocument();
  });

  it("renders the small size", () => {
    render(<Slider size="sm" defaultValue={[50]} />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "50");
  });
});
