import { describe, it, expect } from "vitest"
import path from "path"
// The lint is plain .mjs at the repo root (it also runs as `pnpm lint`), so it
// has no types of its own.
// @ts-expect-error -- untyped module
import { lintTokens, run, SCHEMA_FAMILIES, LEGACY_NAMES } from "../../../../../scripts/lint-tokens.mjs"

interface Problem {
  rule: "family" | "undefined" | "legacy"
  token: string
  file: string
  line: number
  message: string
}

const ROOT = path.resolve(__dirname, "../../../../..")

// The token schema: every custom property belongs to one of the families in
// scripts/lint-tokens.mjs (SCHEMA_FAMILIES). A new family is a schema
// decision, not something a component can add on its own.
describe("token schema", () => {
  it("passes on the real tree", () => {
    const problems = run(ROOT) as Problem[]
    expect(problems.map((p) => p.message)).toEqual([])
  })

  it("fails on a new family, naming the token and the file and pointing at the list", () => {
    const problems = lintTokens([
      { path: "packages/tokens/src/themes.css", text: ":root {\n  --container-bg: white;\n  --widget-bg: red;\n}" },
    ]) as Problem[]
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatchObject({ rule: "family", token: "--widget-bg", file: "packages/tokens/src/themes.css", line: 3 })
    expect(problems[0].message).toContain("explicit schema decision")
    expect(problems[0].message).toContain("SCHEMA_FAMILIES in scripts/lint-tokens.mjs")
  })

  it("fails on a new family set from a component's style object", () => {
    const problems = lintTokens([
      { path: "packages/core/src/components/widget.tsx", text: 'const s = { "--widget-bg": "red", "--eluan-widget-x": "1px" }' },
    ]) as Problem[]
    expect(problems.map((p) => [p.rule, p.token])).toEqual([["family", "--widget-bg"]])
  })

  it("fails on a read nothing defines, and allows private and third-party variables", () => {
    const problems = lintTokens([
      { path: "packages/tokens/src/themes.css", text: ":root { --container-bg: white; }" },
      {
        path: "packages/core/src/components/widget.tsx",
        text: [
          'const a = "var(--container-bg)"',
          'const b = "var(--container-bgg)"',
          'const c = "var(--eluan-widget-x) var(--radix-popper-anchor-width)"',
        ].join("\n"),
      },
    ]) as Problem[]
    expect(problems.map((p) => [p.rule, p.token, p.line])).toEqual([["undefined", "--container-bgg", 2]])
  })

  it("fails when a removed name comes back", () => {
    const problems = lintTokens([
      { path: "packages/core/src/components/widget.tsx", text: 'const a = "var(--control-bg)"' },
    ]) as Problem[]
    expect(problems.some((p) => p.rule === "legacy" && p.token === "--control-bg")).toBe(true)
  })

  it("keeps elevation and drops the look-layer families", () => {
    expect(SCHEMA_FAMILIES).toContain("elevation")
    for (const family of ["control", "nav", "item", "shell", "tooltip", "overlay", "focus", "accent", "density"]) {
      expect(SCHEMA_FAMILIES).not.toContain(family)
    }
    expect(LEGACY_NAMES).toContain("--focus-ring")
  })
})
