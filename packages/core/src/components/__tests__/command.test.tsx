import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "../command";

const Palette = () => (
  <Command>
    <CommandInput placeholder="Type a command..." />
    <CommandList>
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="Suggestions">
        <CommandItem>Profile</CommandItem>
        <CommandItem>Settings</CommandItem>
        <CommandItem>Billing</CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
);

describe("Command", () => {
  it("renders the search input and options", () => {
    render(<Palette />);
    expect(
      screen.getByPlaceholderText("Type a command...")
    ).toBeInTheDocument();
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("filters options as the query changes", async () => {
    render(<Palette />);
    await userEvent.type(
      screen.getByPlaceholderText("Type a command..."),
      "sett"
    );
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.queryByText("Profile")).not.toBeInTheDocument();
  });

  it("shows the empty state when nothing matches", async () => {
    render(<Palette />);
    await userEvent.type(
      screen.getByPlaceholderText("Type a command..."),
      "zzzz"
    );
    expect(screen.getByText("No results found.")).toBeInTheDocument();
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("passes a controlled value and onValueChange through to the input", async () => {
    const onValueChange = vi.fn();
    function Controlled() {
      const [search, setSearch] = useState("");
      return (
        <Command>
          <CommandInput
            placeholder="Type a command..."
            value={search}
            onValueChange={(next) => {
              onValueChange(next);
              setSearch(next);
            }}
          />
          <CommandList>
            <CommandItem>Profile</CommandItem>
            <CommandItem>Settings</CommandItem>
          </CommandList>
        </Command>
      );
    }
    render(<Controlled />);
    const input = screen.getByPlaceholderText("Type a command...");
    await userEvent.type(input, "pro");
    expect(onValueChange).toHaveBeenLastCalledWith("pro");
    expect(input).toHaveValue("pro");
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.queryByText("Settings")).not.toBeInTheDocument();
  });

  it("fits icons passed straight into an item", () => {
    const { container } = render(
      <Command>
        <CommandList>
          <CommandGroup>
            <CommandItem>
              <svg data-testid="icon" aria-hidden="true" />
              Calendar
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    );
    expect(screen.getByRole("option", { name: "Calendar" })).toContainElement(
      screen.getByTestId("icon")
    );
    // cmdk items take arbitrary children, so the fit is a scoped raw rule.
    expect(container.querySelector("style")?.textContent).toContain(
      "[cmdk-item] > svg"
    );
  });
});
