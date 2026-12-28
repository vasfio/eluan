import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { EmailInput } from "../email-input";

describe("EmailInput", () => {
  it("renders an email input", () => {
    render(<EmailInput />);
    const input = screen.getByRole("textbox");
    expect(input).toBeInTheDocument();
  });

  it("accepts email input", async () => {
    render(<EmailInput />);
    await userEvent.type(screen.getByRole("textbox"), "test@example.com");
    expect(screen.getByRole("textbox")).toHaveValue("test@example.com");
  });

  it("renders disabled", () => {
    render(<EmailInput disabled />);
    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("fires onChange", async () => {
    const onChange = vi.fn();
    render(<EmailInput onChange={onChange} />);
    await userEvent.type(screen.getByRole("textbox"), "a");
    expect(onChange).toHaveBeenCalled();
  });

  it.each([
    ["test@example.com", true],
    ["first.last@mail.example.co", true],
    ["a@b.c", true],
    ["a@b..c", true],
    ["a@.b.c", true],
    ["plain", false],
    ["@example.com", false],
    ["a@example", false],
    ["a@.com", false],
    ["a@example.", false],
    ["a@b@c.com", false],
    ["a b@example.com", false],
    ["a@exam ple.com", false],
  ])("reports %j as valid: %s", (value, expected) => {
    const onValidationChange = vi.fn();
    render(<EmailInput onValidationChange={onValidationChange} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value } });
    expect(onValidationChange).toHaveBeenLastCalledWith(expected);
  });

  it("validates a long, almost-valid address without backtracking", () => {
    // The pattern this replaced took seconds on this input. It ends in a
    // second "@" because email inputs trim a trailing space before we see it.
    const value = "!@!." + "!.".repeat(25000) + "@";
    const onValidationChange = vi.fn();
    render(<EmailInput onValidationChange={onValidationChange} />);
    const start = performance.now();
    fireEvent.change(screen.getByRole("textbox"), { target: { value } });
    expect(performance.now() - start).toBeLessThan(500);
    expect(onValidationChange).toHaveBeenLastCalledWith(false);
  });
});
