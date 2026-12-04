import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { SearchInput, CommandSearch, AutocompleteSearch } from "../search-input";

describe("SearchInput", () => {
  it("renders a search input", () => {
    render(<SearchInput />);
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
  });

  it("accepts typed text", async () => {
    render(<SearchInput />);
    await userEvent.type(screen.getByRole("searchbox"), "query");
    expect(screen.getByRole("searchbox")).toHaveValue("query");
  });

  it("renders with placeholder", () => {
    render(<SearchInput placeholder="Search..." />);
    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
  });

  it("fires onValueChange", async () => {
    const onValueChange = vi.fn();
    render(<SearchInput onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole("searchbox"), "x");
    expect(onValueChange).toHaveBeenCalled();
  });
});

const fruits = ["Apple", "Banana", "Cherry"];

// Filters a list from the field's value, the way a page wires a search field.
function UncontrolledFilter() {
  const [query, setQuery] = useState("");
  const shown = fruits.filter((f) => f.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <CommandSearch aria-label="Search fruit" onValueChange={setQuery} />
      <ul>
        {shown.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </>
  );
}

function ControlledCommandSearch({ onValueChange }: { onValueChange: (v: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <CommandSearch
      aria-label="Search fruit"
      value={value}
      onValueChange={(next) => {
        onValueChange(next);
        setValue(next);
      }}
    />
  );
}

describe("CommandSearch", () => {
  it("filters as the user types when uncontrolled", async () => {
    render(<UncontrolledFilter />);
    await userEvent.type(screen.getByRole("searchbox"), "ban");
    expect(screen.getByRole("searchbox")).toHaveValue("ban");
    expect(screen.getByText("Banana")).toBeInTheDocument();
    expect(screen.queryByText("Apple")).not.toBeInTheDocument();
    expect(screen.queryByText("Cherry")).not.toBeInTheDocument();
  });

  it("calls onValueChange and reflects the new value when controlled", async () => {
    const onValueChange = vi.fn();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ControlledCommandSearch onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole("searchbox"), "ch");
    expect(onValueChange).toHaveBeenNthCalledWith(1, "c");
    expect(onValueChange).toHaveBeenNthCalledWith(2, "ch");
    expect(screen.getByRole("searchbox")).toHaveValue("ch");
    // No "value without onChange" read-only warning, no unknown-prop warnings.
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it("runs onSearch on Enter and clears on Escape", async () => {
    const onSearch = vi.fn();
    const onClear = vi.fn();
    render(<CommandSearch aria-label="Search" onSearch={onSearch} onClear={onClear} />);
    const box = screen.getByRole("searchbox");
    await userEvent.type(box, "pear{Enter}");
    expect(onSearch).toHaveBeenCalledWith("pear");
    await userEvent.keyboard("{Escape}");
    expect(box).toHaveValue("");
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("shows the shortcut hint while empty and focuses on Cmd+K", async () => {
    render(<CommandSearch aria-label="Search" />);
    expect(screen.getByText("K")).toBeInTheDocument();
    await userEvent.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });
});

describe("SearchInput (controlled)", () => {
  it("reflects the parent's value", async () => {
    function Controlled() {
      const [value, setValue] = useState("");
      return <SearchInput aria-label="Search" value={value} onValueChange={setValue} />;
    }
    render(<Controlled />);
    await userEvent.type(screen.getByRole("searchbox"), "abc");
    expect(screen.getByRole("searchbox")).toHaveValue("abc");
  });
});

describe("AutocompleteSearch", () => {
  const options = [
    { value: "a", label: "Apple" },
    { value: "b", label: "Banana" },
  ];

  it("exposes the dropdown as a listbox of options", async () => {
    render(<AutocompleteSearch options={options} />);
    await userEvent.click(screen.getByRole("combobox"));

    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("wires aria-activedescendant to the highlighted option", async () => {
    render(<AutocompleteSearch options={options} />);
    const input = screen.getByRole("combobox");
    await userEvent.click(input);

    // No active option until the user navigates.
    expect(input).not.toHaveAttribute("aria-activedescendant");

    await userEvent.keyboard("{ArrowDown}");
    const first = screen.getByRole("option", { name: /Apple/ });
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", first.id);
  });
});
