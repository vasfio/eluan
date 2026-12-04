import * as stylex from "@stylexjs/stylex";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "../sheet";

// StyleX is atomic: each declaration compiles to one class, so a component
// carries a declaration exactly when it carries that declaration's class.
const probe = stylex.create({
  column: { display: "flex", flexDirection: "column" },
  grid: { display: "grid" },
  pushDown: { marginTop: "auto" },
  scrollY: { overflowY: "auto" },
});
const classesOf = (style: stylex.StyleXStyles) =>
  (stylex.props(style).className ?? "").split(" ").filter(Boolean);
const hasStyle = (element: HTMLElement, style: stylex.StyleXStyles) =>
  classesOf(style).every((cls) => element.classList.contains(cls));

describe("Sheet", () => {
  const TestSheet = () => (
    <Sheet>
      <SheetTrigger>Open Sheet</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Sheet Title</SheetTitle>
        </SheetHeader>
        <p>Sheet body</p>
      </SheetContent>
    </Sheet>
  );

  it("renders trigger", () => {
    render(<TestSheet />);
    expect(screen.getByText("Open Sheet")).toBeInTheDocument();
  });

  it("content hidden by default", () => {
    render(<TestSheet />);
    expect(screen.queryByText("Sheet Title")).not.toBeInTheDocument();
  });

  it("shows content on trigger click", async () => {
    render(<TestSheet />);
    await userEvent.click(screen.getByText("Open Sheet"));
    expect(screen.getByText("Sheet Title")).toBeInTheDocument();
    expect(screen.getByText("Sheet body")).toBeInTheDocument();
  });
});

describe("Sheet layout", () => {
  const sides = ["top", "right", "bottom", "left"] as const;

  it.each(sides)("stacks the %s sheet's children in a column, not grid rows", (side) => {
    render(
      <Sheet open>
        <SheetContent side={side} aria-describedby={undefined}>
          <SheetHeader>
            <SheetTitle>Title</SheetTitle>
          </SheetHeader>
          <p>Body</p>
          <SheetFooter data-testid="footer">Actions</SheetFooter>
        </SheetContent>
      </Sheet>
    );
    const panel = screen.getByRole("dialog");
    expect(hasStyle(panel, probe.column)).toBe(true);
    expect(hasStyle(panel, probe.grid)).toBe(false);
  });

  it("pins SheetFooter to the end of the column with an auto top margin", () => {
    render(
      <Sheet open>
        <SheetContent aria-describedby={undefined}>
          <SheetHeader data-testid="header">
            <SheetTitle>Title</SheetTitle>
          </SheetHeader>
          <SheetFooter data-testid="footer">Actions</SheetFooter>
        </SheetContent>
      </Sheet>
    );
    expect(hasStyle(screen.getByTestId("footer"), probe.pushDown)).toBe(true);
    expect(hasStyle(screen.getByTestId("header"), probe.pushDown)).toBe(false);
  });

  it.each(["left", "right"] as const)("lets a long %s sheet scroll", (side) => {
    render(
      <Sheet open>
        <SheetContent side={side} aria-describedby={undefined}>
          <SheetTitle>Title</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    expect(hasStyle(screen.getByRole("dialog"), probe.scrollY)).toBe(true);
  });

  it.each(["top", "bottom"] as const)("sizes the %s sheet to its content", (side) => {
    render(
      <Sheet open>
        <SheetContent side={side} aria-describedby={undefined}>
          <SheetTitle>Title</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    expect(hasStyle(screen.getByRole("dialog"), probe.scrollY)).toBe(false);
  });

  it("keeps header, body and footer in source order with arbitrary children", () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit</SheetTitle>
            <SheetDescription>Change the record.</SheetDescription>
          </SheetHeader>
          <form aria-label="Record">
            <input aria-label="Name" />
          </form>
          <SheetFooter>
            <button type="submit">Save</button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    );
    const panel = screen.getByRole("dialog");
    const children = Array.from(panel.children);
    const form = screen.getByRole("form", { name: "Record" });
    const save = screen.getByRole("button", { name: "Save" });
    const heading = screen.getByRole("heading", { name: "Edit" });
    // The close button comes first, then the caller's children unwrapped.
    expect(children.indexOf(heading.parentElement as Element)).toBeLessThan(children.indexOf(form));
    expect(children.indexOf(form)).toBeLessThan(children.indexOf(save.parentElement as Element));
    expect(children.indexOf(save.parentElement as Element)).toBe(children.length - 1);
  });
});
