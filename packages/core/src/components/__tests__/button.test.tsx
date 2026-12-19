import type * as React from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Button } from "../button";

const source = readFileSync(join(__dirname, "../button.tsx"), "utf8");
const looks = readFileSync(join(__dirname, "../../../../tokens/src/styles.css"), "utf8");
const themes = readFileSync(join(__dirname, "../../../../tokens/src/themes.css"), "utf8");

// The body of one variant's style object in button.tsx.
const variantBlock = (name: string) => {
  const start = source.indexOf(`  ${name}: {`);
  const end = source.indexOf("\n  },\n", start);
  return source.slice(start, end);
};

// The per-mode block in styles.css that declares the Secondary and Tertiary
// bases: light and dim share one block, dark has its own.
const baseBlock = (selectorTail: string) => {
  const start = looks.indexOf(`${selectorTail} {\n  --action-secondary-bg:`);
  return looks.slice(start, looks.indexOf("\n}", start));
};
const lightDimBlock = baseBlock('[data-mode="Dim"]');
const darkBlock = baseBlock('[data-mode="Dark"]');

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("calls onClick when clicked", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is disabled when disabled prop is set", () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("does not fire onClick when disabled", async () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Disabled</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders all variants without throwing", () => {
    const { rerender } = render(<Button variant="destructive">Delete</Button>);
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();

    rerender(<Button variant="secondary">Secondary</Button>);
    expect(screen.getByRole("button", { name: "Secondary" })).toBeInTheDocument();

    rerender(<Button variant="tertiary">Tertiary</Button>);
    expect(screen.getByRole("button", { name: "Tertiary" })).toBeInTheDocument();

    rerender(<Button variant="ghost">Ghost</Button>);
    expect(screen.getByRole("button", { name: "Ghost" })).toBeInTheDocument();
  });

  it("renders the deprecated outline variant exactly like secondary", () => {
    const { rerender } = render(<Button variant="secondary">A</Button>);
    const secondaryClass = screen.getByRole("button").className;
    rerender(<Button variant="outline">A</Button>);
    expect(screen.getByRole("button").className).toBe(secondaryClass);
  });

  it("gives every variant its own look apart from the outline alias", () => {
    const variants = ["default", "destructive", "secondary", "tertiary", "ghost"] as const;
    const classes = new Set<string>();
    const { rerender } = render(<Button>A</Button>);
    for (const variant of variants) {
      rerender(<Button variant={variant}>A</Button>);
      classes.add(screen.getByRole("button").className);
    }
    expect(classes.size).toBe(variants.length);
  });

  it("renders all sizes without throwing", () => {
    const { rerender } = render(<Button size="sm">Small</Button>);
    expect(screen.getByRole("button", { name: "Small" })).toBeInTheDocument();

    rerender(<Button size="lg">Large</Button>);
    expect(screen.getByRole("button", { name: "Large" })).toBeInTheDocument();

    rerender(<Button size="icon">I</Button>);
    expect(screen.getByRole("button", { name: "I" })).toBeInTheDocument();
  });

  it("renders as child element with asChild", () => {
    render(<Button asChild><a href="/home">Home</a></Button>);
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("does not forward className overrides", () => {
    const overrideProps = {
      className: "extra-class",
    } as unknown as React.ComponentProps<typeof Button>;

    render(<Button {...overrideProps}>Styled</Button>);
    expect(screen.getByRole("button")).not.toHaveClass("extra-class");
  });

  describe("material", () => {
    it("gives the filled variants a 1px edge from their own token", () => {
      expect(variantBlock("variantDefault")).toContain('borderColor: "var(--action-primary-border)"');
      expect(variantBlock("variantDefault")).toContain("borderWidth: 1");
      expect(variantBlock("variantDestructive")).toContain('borderColor: "var(--destructive-solid-border)"');
      expect(variantBlock("variantDestructive")).toContain("borderWidth: 1");
      expect(looks).toMatch(/--action-primary-border: color-mix\(in oklab, var\(--action-primary-bg\), black \d+%\)/);
      expect(looks).toMatch(/--destructive-solid-border: color-mix\(in oklab, var\(--destructive-solid-bg\), black \d+%\)/);
    });

    it("keeps tertiary flat: a tint and a faint accent border, no sheen, no drop", () => {
      const tertiary = variantBlock("variantTertiary");
      expect(tertiary).not.toContain("backgroundImage");
      expect(tertiary).not.toContain("boxShadow");
      expect(tertiary).toContain("var(--action-tertiary-border)");
      expect(tertiary).toContain("var(--action-tertiary-border-hover)");
      expect(tertiary).toContain("borderWidth: 1");
    });

    it("draws the secondary label and border in one colour", () => {
      const secondary = variantBlock("variantSecondary");
      expect(secondary).toContain('borderColor: "var(--action-secondary-border)"');
      expect(secondary).toContain('color: "var(--action-secondary-fg)"');
      expect(looks).toContain("--action-secondary-border: var(--action-secondary-fg);");
    });

    it("reads only its own variant's --action-* tokens in each variant", () => {
      const own: Record<string, string> = {
        variantDefault: "primary",
        variantSecondary: "secondary",
        variantTertiary: "tertiary",
        variantGhost: "ghost",
      };
      for (const [block, variant] of Object.entries(own)) {
        const names = [...variantBlock(block).matchAll(/var\((--action-[a-z]+)-/g)].map((m) => m[1]);
        expect(names.length, block).toBeGreaterThan(0);
        for (const name of names) expect(name, block).toBe(`--action-${variant}`);
      }
      expect(variantBlock("variantDestructive")).not.toContain("--action-");
    });

    it("gives tertiary its own label token, the same accent mix as secondary's", () => {
      expect(variantBlock("variantTertiary")).toContain('color: "var(--action-tertiary-fg)"');
      expect(looks).toContain(
        "--action-tertiary-fg: color-mix(in oklab, var(--action-primary-bg), var(--foregrounds-primary) 45%);"
      );
      expect(looks).toContain(
        "--action-secondary-fg: color-mix(in oklab, var(--action-primary-bg), var(--foregrounds-primary) 45%);"
      );
    });

    it("builds secondary and tertiary on the raised fill in light and dim, and on the surface behind them in dark", () => {
      // Secondary reads its own rest fill, not the raised fill.
      expect(variantBlock("variantSecondary")).toContain('default: "var(--action-secondary-bg)"');
      expect(variantBlock("variantSecondary")).not.toContain("--interactive-bg-raised");
      // Each variant's base, per mode: the raised fill in light and dim;
      // transparent in dark, so the button takes the surface it sits on.
      expect(lightDimBlock).toContain("--action-secondary-bg: var(--interactive-bg-raised);");
      expect(lightDimBlock).toContain("--action-tertiary-bg-base: var(--interactive-bg-raised);");
      expect(darkBlock).toContain("--action-secondary-bg: transparent;");
      expect(darkBlock).toContain("--action-tertiary-bg-base: transparent;");
      // Every tint is the accent over that variant's own base.
      for (const [token, pct, base] of [
        ["--action-secondary-bg-hover", 6, "--action-secondary-bg"],
        ["--action-secondary-bg-active", 10, "--action-secondary-bg"],
        ["--action-tertiary-bg", 8, "--action-tertiary-bg-base"],
        ["--action-tertiary-bg-hover", 12, "--action-tertiary-bg-base"],
        ["--action-tertiary-bg-active", 16, "--action-tertiary-bg-base"],
      ] as const) {
        expect(looks, token).toMatch(
          new RegExp(`${token}: color-mix\\(\\s*in oklab,\\s*var\\(--action-primary-bg\\) ${pct}%,\\s*var\\(${base}, var\\(--interactive-bg-raised\\)\\)\\s*\\);`)
        );
      }
      // The dark-only pressed mix is gone: the label clears 4.5:1 without it.
      expect(looks).not.toContain("--action-tertiary-bg-active-mix");
    });

    it("keeps secondary's sheen and drop in light and dim, and draws it flat in dark", () => {
      const secondary = variantBlock("variantSecondary");
      expect(secondary).toContain('backgroundImage: "var(--action-secondary-sheen)"');
      expect(secondary).toContain('boxShadow: "var(--action-secondary-shadow)"');
      expect(lightDimBlock).toContain("--action-secondary-sheen: var(--elevation-control-sheen);");
      expect(lightDimBlock).toContain("--action-secondary-shadow: var(--elevation-control-solid);");
      expect(darkBlock).toContain("--action-secondary-sheen: none;");
      expect(darkBlock).toContain("--action-secondary-shadow: none;");
      // Only Secondary reads them.
      for (const block of ["variantDefault", "variantDestructive", "variantCaution", "variantPositive", "variantTertiary", "variantGhost"]) {
        expect(variantBlock(block), block).not.toMatch(/--action-secondary-(sheen|shadow)/);
      }
      // The shared raised sheen and drop, which other components read, are untouched.
      expect(looks).toMatch(/--elevation-control-sheen: linear-gradient\(\s*to bottom,\s*color-mix\(in oklab, white 6%, transparent\),/);
    });

    it("fills destructive with a deep Torch Red, darker than the orange accent", () => {
      expect(themes).toContain("--destructive-solid-bg: var(--color-torchred-700);");
      expect(themes).toContain("--destructive-solid-bg-hover: var(--color-torchred-800);");
      expect(themes).toContain("--destructive-solid-bg-active: var(--color-torchred-900);");
    });

    it("keeps every bordered variant inside the box, so heights match Input and Select", () => {
      expect(variantBlock("base")).toContain('boxSizing: "border-box"');
      expect(variantBlock("sizeDefault")).toContain('height: "var(--size-lg)"');
      expect(variantBlock("sizeSm")).toContain('height: "var(--size-md)"');
      expect(variantBlock("sizeLg")).toContain('height: "var(--size-xl)"');
    });
  });
});
