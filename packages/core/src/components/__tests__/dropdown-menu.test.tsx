import * as stylex from "@stylexjs/stylex";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "../dropdown-menu";

const TestMenu = ({ onSelect }: { onSelect?: () => void }) => (
  <DropdownMenu>
    <DropdownMenuTrigger>Options</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuLabel>My Account</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={onSelect}>Profile</DropdownMenuItem>
      <DropdownMenuItem>Settings</DropdownMenuItem>
      <DropdownMenuItem disabled>Disabled Item</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

describe("DropdownMenu", () => {
  it("renders trigger", () => {
    render(<TestMenu />);
    expect(screen.getByText("Options")).toBeInTheDocument();
  });

  it("menu hidden by default", () => {
    render(<TestMenu />);
    expect(screen.queryByText("Profile")).not.toBeInTheDocument();
  });

  it("opens on trigger click", async () => {
    render(<TestMenu />);
    await userEvent.click(screen.getByText("Options"));
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("calls onSelect when item clicked", async () => {
    const onSelect = vi.fn();
    render(<TestMenu onSelect={onSelect} />);
    await userEvent.click(screen.getByText("Options"));
    await userEvent.click(screen.getByText("Profile"));
    expect(onSelect).toHaveBeenCalled();
  });

  it("disabled item cannot be clicked", async () => {
    render(<TestMenu />);
    await userEvent.click(screen.getByText("Options"));
    expect(screen.getByText("Disabled Item")).toHaveAttribute("data-disabled");
  });
});

// StyleX is atomic: an element carries a declaration exactly when it carries
// that declaration's class.
const probe = stylex.create({ gap: { gap: "var(--spacing-sm)" } });
const gapClass = stylex.props(probe.gap).className ?? "";

describe("DropdownMenu indicator items", () => {
  it("keeps the same gap as a plain item between the label and the indicator", () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Options</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Plain</DropdownMenuItem>
          <DropdownMenuCheckboxItem checked>Show archived invoices</DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup value="due">
            <DropdownMenuRadioItem value="due">Due date, oldest first</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    );
    expect(gapClass).not.toBe("");
    expect(screen.getByRole("menuitem", { name: "Plain" })).toHaveClass(gapClass);
    expect(screen.getByRole("menuitemcheckbox")).toHaveClass(gapClass);
    expect(screen.getByRole("menuitemradio")).toHaveClass(gapClass);
  });
});
