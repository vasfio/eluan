import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, describe, expect, it } from "vitest"
// The CLI is plain .mjs, shipped as written, so it has no types of its own.
// @ts-expect-error -- untyped module
import { checkSource } from "../../bin/lib/check.mjs"
// @ts-expect-error -- untyped module
import { installSkill, skillStatus } from "../../bin/lib/skill.mjs"

interface Finding {
  line: number
  rule: string
}

const rules = (file: string, text: string, options = {}) =>
  (checkSource(file, text, options) as Finding[]).map((finding) => finding.rule)

describe("eluan check", () => {
  it("passes a screen built from primitives and tokens", () => {
    const screen = `
      import { Row, Stack, Typography } from "@eluan/core"
      export const Screen = () => (
        <Stack as="main" pad="xl" gap="3xl">
          <Typography variant="title" as="h1" size="xl">Invoices</Typography>
          <Row justify="end" onClick={() => console.log("className=")}>
            <Typography as="span" size="sm" tabular>18,240</Typography>
          </Row>
        </Stack>
      )`
    expect(rules("screen.tsx", screen, { app: true })).toEqual([])
  })

  it("flags className and style on Eluan components only", () => {
    const screen = `
      import { Card as Panel, Button } from "@eluan/core"
      export const Screen = () => (
        <div className="mine">
          <Panel className="wide"><Button style={{ color: "var(--container-fg)" }}>Save</Button></Panel>
        </div>
      )`
    expect(rules("screen.tsx", screen)).toEqual(["no-classname", "no-classname"])
  })

  it("flags raw colours and lengths, and leaves hairlines and media queries alone", () => {
    const screen = `
      const wide = window.matchMedia("(min-width: 768px)")
      export const Box = () => (
        <div style={{ marginBottom: 16, padding: "1rem", border: "1px solid var(--container-border)", color: "#ff0044", top: 0 }} />
      )`
    expect(rules("box.tsx", screen).sort()).toEqual(["raw-colour", "raw-length", "raw-length"])
  })

  it("flags arithmetic on scale tokens and primitive tokens in stylesheets", () => {
    const css = `
      .chart { height: calc(var(--size-4xl) * 2.5); }
      .ok { width: calc(100% - var(--spacing-xl)); border: 1px solid var(--container-border); }
      .bad {
        color: var(--color-mono-500);
        padding: 12px;
        box-shadow: 0 1px 2px rgb(0 0 0 / 0.1);
      }`
    expect(rules("app.css", css).sort()).toEqual(["no-shadow-motion", "primitive-token", "raw-length", "token-calc"])
  })

  it("flags Radix imports and hand-sized Lucide icons", () => {
    const screen = `
      import * as Dialog from "@radix-ui/react-dialog"
      import { Search } from "lucide-react"
      export const Field = () => <Search size={16} />`
    expect(rules("field.tsx", screen).sort()).toEqual(["icon-size", "radix-import"])
  })

  it("checks the app type ramp only when asked", () => {
    const screen = `
      import { Typography } from "@eluan/core"
      export const Header = () => (
        <>
          <Typography variant="title" as="h1">Traffic</Typography>
          <Typography variant="lead" tone="muted">Visits per site.</Typography>
          <Typography
            variant="heading"
            as="h2"
            size="lg"
          >
            Pages
          </Typography>
        </>
      )`
    expect(rules("header.tsx", screen)).toEqual([])
    expect(rules("header.tsx", screen, { app: true })).toEqual(["app-type-ramp", "app-type-ramp"])
  })

  it("leaves raw colours on custom properties in a generated theme block alone", () => {
    const css = `
      [data-theme-custom="lime"] {
        --color-neutral-0: #ffffff;
        --action-primary-bg: #b3e200;
      }
      /* the dark block */
      [data-theme-custom="lime"][data-mode="dark"],
      [data-theme-custom="lime"] [data-mode="dark"] {
        --action-primary-bg: rgb(179 226 0);
      }
      @layer theme {
        @media (prefers-color-scheme: dark) {
          [data-theme-custom="lime"]:not([data-mode]) {
            --action-primary-bg: #b3e200;
          }
        }
      }
      [data-theme-custom="lime"] {
        &[data-mode="dim"] {
          --action-primary-bg: #a0cc00;
        }
      }`
    expect(rules("globals.css", css)).toEqual([])
  })

  it("still flags raw colours outside a theme block, and on normal properties inside one", () => {
    const css = `
      :root { --brand: #b3e200; }
      :root {
        --brand: #b3e200;
      }
      .card {
        --card-bg: #ffffff;
      }
      [data-mode="dark"] {
        --card-bg: #111111;
      }
      [data-theme-custom="lime"], .card {
        --card-bg: #ffffff;
      }
      [data-theme-custom="lime"] {
        --action-primary-bg: #b3e200;
        color: #ffffff;
        .card {
          --card-bg: #ffffff;
        }
      }
      .after {
        --card-bg: #000000;
      }`
    const findings = checkSource("globals.css", css) as Finding[]
    expect(findings.map((finding) => [finding.line, finding.rule])).toEqual([
      [4, "raw-colour"],
      [7, "raw-colour"],
      [10, "raw-colour"],
      [13, "raw-colour"],
      [17, "raw-colour"],
      [19, "raw-colour"],
      [23, "raw-colour"],
    ])
  })

  it("skips a finding that carries an eluan-ignore reason", () => {
    const css = `
      /* eluan-ignore: the map tile server needs a pixel size */
      .map { height: 320px; }`
    expect(rules("map.css", css)).toEqual([])
  })
})

describe("eluan skill", () => {
  const made: string[] = []
  const project = () => {
    const dir = mkdtempSync(join(tmpdir(), "eluan-skill-"))
    made.push(dir)
    return dir
  }
  afterEach(() => {
    for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true })
  })

  it("installs the skill without maintainers' notes and points CLAUDE.md at it", () => {
    const dir = project()
    writeFileSync(join(dir, "CLAUDE.md"), "# Notes\n\nKeep this line.\n")
    expect(skillStatus(dir).state).toBe("missing")

    const result = installSkill(dir, { app: true })
    expect(result.files).toBeGreaterThan(80)
    const router = readFileSync(join(dir, ".claude/skills/eluan/SKILL.md"), "utf8")
    expect(router).toContain("patterns/app-shell.md")
    expect(readFileSync(join(dir, ".claude/skills/eluan/patterns/page-layout.md"), "utf8")).not.toContain("REVIEW")

    const claude = readFileSync(join(dir, "CLAUDE.md"), "utf8")
    expect(claude).toContain("Keep this line.")
    expect(claude).toContain("npx @eluan/core check --app")
    expect(existsSync(join(dir, "AGENTS.md"))).toBe(false)
    expect(skillStatus(dir)).toMatchObject({ state: "current", app: true })
  })

  it("reports a changed copy as stale and rewrites its block in place", () => {
    const dir = project()
    installSkill(dir)
    writeFileSync(join(dir, ".claude/skills/eluan/SKILL.md"), "edited by hand\n")
    expect(skillStatus(dir).state).toBe("stale")

    installSkill(dir)
    expect(skillStatus(dir).state).toBe("current")
    const claude = readFileSync(join(dir, "CLAUDE.md"), "utf8")
    expect(claude.match(/eluan:start/g)).toHaveLength(1)
  })
})
