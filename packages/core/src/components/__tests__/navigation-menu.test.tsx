import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuBarLink,
  navigationMenuTriggerStyle,
} from "../navigation-menu";

const TestMenu = () => (
  <NavigationMenu>
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Products</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);

describe("NavigationMenu", () => {
  it("renders a navigation landmark", () => {
    render(<TestMenu />);
    expect(screen.getAllByRole("navigation").length).toBeGreaterThan(0);
  });

  it("renders trigger and top-level links", () => {
    render(<TestMenu />);
    expect(
      screen.getByRole("button", { name: "Products" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Docs" })).toBeInTheDocument();
  });

  it("keeps submenu content collapsed until the trigger opens", () => {
    render(<TestMenu />);
    expect(
      screen.getByRole("button", { name: "Products" })
    ).toHaveAttribute("data-state", "closed");
    expect(screen.queryByRole("link", { name: "Analytics" })).toBeNull();
  });

  it("opens the submenu when the trigger is activated", async () => {
    render(<TestMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Products" }));
    expect(
      await screen.findByRole("link", { name: "Analytics" })
    ).toBeInTheDocument();
  });

  it("styles a bar link exactly like a trigger, and marks the current page", () => {
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuBarLink href="/sale" active>
              Sale
            </NavigationMenuBarLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    );
    const link = screen.getByRole("link", { name: "Sale" });
    const trigger = screen.getByRole("button", { name: "Products" });
    expect(link.className).toBe(trigger.className);
    expect(link.className).toBe(navigationMenuTriggerStyle());
    expect(link).toHaveAttribute("data-active");
    expect(link).toHaveAttribute("aria-current", "page");
  });

  it("keeps the bar flat: no background, shadow or ring on the list", () => {
    const source = readFileSync(join(__dirname, "../navigation-menu.tsx"), "utf8");
    const start = source.indexOf("  list: {");
    const list = source.slice(start, source.indexOf("\n  },\n", start));
    expect(list).not.toMatch(/backgroundColor|boxShadow|borderWidth|borderColor|outline/);
    // The dropdown viewport still floats.
    const vStart = source.indexOf("  viewport: {");
    const viewport = source.slice(vStart, source.indexOf("\n  },\n", vStart));
    expect(viewport).toContain('boxShadow: "var(--elevation-4)"');
    expect(viewport).toContain('backgroundColor: "var(--container-bg)"');
  });
});
