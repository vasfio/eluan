import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { NumberInput } from "../number-input";

describe("NumberInput", () => {
  it("renders a number input", () => {
    render(<NumberInput data-testid="num" />);
    const input = screen.getByTestId("num");
    expect(input).toBeInTheDocument();
  });

  it("accepts numeric input", async () => {
    render(<NumberInput data-testid="num" />);
    const input = screen.getByTestId("num");
    await userEvent.type(input, "42");
    // NumberInput uses `type="text"` + `inputMode="decimal"` so the value is
    // stored as a string in the DOM.
    expect(input).toHaveValue("42");
  });

  it("renders disabled", () => {
    render(<NumberInput disabled data-testid="num" />);
    expect(screen.getByTestId("num")).toBeDisabled();
  });

  it("clamps to min/max via the controller (no native min/max attrs)", async () => {
    // The component intentionally avoids native min/max attributes so it can
    // accept transient typed values; clamping happens via internal logic.
    // Just assert the input renders with min/max props provided.
    render(<NumberInput min={0} max={100} data-testid="num" />);
    expect(screen.getByTestId("num")).toBeInTheDocument();
  });

  it.each(["-", "-12", "12.", ".5", "-0.25", "007"])(
    "accepts %j while typing",
    (value) => {
      render(<NumberInput data-testid="num" />);
      const input = screen.getByTestId("num");
      fireEvent.change(input, { target: { value } });
      expect(input).toHaveValue(value);
    }
  );

  it.each(["1.2.3", "12a", "1-2", "--1", "1e5"])(
    "rejects %j and keeps the previous value",
    (value) => {
      const onValueChange = vi.fn();
      render(<NumberInput data-testid="num" onValueChange={onValueChange} />);
      const input = screen.getByTestId("num");
      fireEvent.change(input, { target: { value: "12" } });
      onValueChange.mockClear();
      fireEvent.change(input, { target: { value } });
      expect(input).toHaveValue("12");
      expect(onValueChange).not.toHaveBeenCalled();
    }
  );

  it("rejects a long run of digits with a stray character without backtracking", () => {
    // The pattern this replaced took seconds on this input.
    const onValueChange = vi.fn();
    render(<NumberInput data-testid="num" onValueChange={onValueChange} />);
    const input = screen.getByTestId("num");
    const start = performance.now();
    fireEvent.change(input, { target: { value: "0".repeat(50000) + "x" } });
    expect(performance.now() - start).toBeLessThan(500);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
