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
      .page { background: var(--backgrounds-page); }
      .scrim { background: var(--backgrounds-overlay); }
      .bad {
        color: var(--color-mono-500);
        padding: 12px;
        box-shadow: 0 1px 2px rgb(0 0 0 / 0.1);
      }`
    expect(rules("app.css", css).sort()).toEqual(["no-shadow", "primitive-token", "raw-length", "token-calc"])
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

  it("flags literal durations and curves on motion properties, and transition: all", () => {
    const css = `
      .fade { transition: opacity 300ms ease-in-out; }
      .slide {
        transition: transform 0.2s cubic-bezier(0.23, 1, 0.32, 1);
        animation-duration: 2s;
        animation-timing-function: ease-in;
      }
      .wild { transition: all var(--duration-sm) var(--ease-out); }
      .tick { animation: tick 1s steps(4); }`
    const findings = checkSource("app.css", css) as (Finding & { message: string })[]
    expect(findings.map((finding) => [finding.line, finding.rule])).toEqual([
      [2, "raw-motion"],
      [2, "raw-motion"],
      [4, "raw-motion"],
      [4, "raw-motion"],
      [5, "raw-motion"],
      [6, "raw-motion"],
      [8, "no-transition-all"],
      [9, "raw-motion"],
      [9, "raw-motion"],
    ])
    const messages = findings.map((finding) => finding.message).join("\n")
    expect(messages).toContain("var(--duration-lg)")
    expect(messages).toContain("var(--ease-in-out)")
    expect(messages).toContain("That is --ease-out's value: use var(--ease-out)")
    expect(messages).toContain("Nothing in Eluan eases in")
    expect(messages).toContain("Spinner or Skeleton")

    const screen = `
      import * as stylex from "@stylexjs/stylex"
      const styles = stylex.create({
        card: {
          transitionDuration: { default: "150ms", ":hover": "var(--duration-sm)" },
          transitionProperty: "all",
          transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
        },
      })
      export const Panel = () => <div style={{ transition: "all 0.3s ease" }} />
      const Glow = styled.div\`
        animation: glow 400ms linear infinite;
      \``
    expect(rules("panel.tsx", screen)).toEqual([
      "raw-motion",
      "no-transition-all",
      "raw-motion",
      "no-transition-all",
      "raw-motion",
      "raw-motion",
    ])
  })

  it("passes motion written with tokens, zero, ease and linear, and numbers outside motion properties", () => {
    const css = `
      .fade { transition: opacity var(--duration-sm) var(--ease-out), scale var(--duration-xs) var(--ease-out); }
      .row { animation: rise var(--duration-lg) var(--ease-out) both; animation-delay: calc(3 * var(--motion-stagger)); }
      .snap { transition-duration: 0s; transition-timing-function: linear; }
      .colour { transition: color var(--duration-sm, 150ms) ease; transition-property: color, background-color; }
      .spin { animation: spin var(--motion-spin-duration) linear infinite; }`
    expect(rules("app.css", css)).toEqual([])

    const screen = `
      import { Tooltip } from "@eluan/core"
      setTimeout(() => setCopied(false), 1500)
      const styles = stylex.create({
        row: { animationName: rise, animationDuration: "var(--duration-lg)", transitionDuration: 0 },
      })
      export const Tip = () => <Tooltip delayDuration={400} delay={150} />
      interface Options { transition: string; animation?: string }`
    expect(rules("tip.tsx", screen)).toEqual([])
  })

  it("leaves the token package's own files alone", () => {
    const css = `:root { --duration-sm: 150ms; } .x { transition: opacity 150ms cubic-bezier(0.23, 1, 0.32, 1); }`
    expect(rules("node_modules/@eluan/tokens/dist/motion.css", css)).toEqual([])
    expect(rules("packages/tokens/src/motion.css", css)).toEqual([])
    expect(rules("src/motion.css", css)).toEqual(["raw-motion", "raw-motion"])
  })

  it("doesn't read comments in a script as motion", () => {
    const screen = `
      // transition: all 0.3s ease-in-out
      /**
       * Fades in, like animation: fade 200ms ease-in.
       *   transition-duration: 150ms
       */
      const url = "https://example.com" // animation-duration: 2s
      const re = /\\/\\/ transition: all 1s/
      export const Panel = () => <div style={{ transition: "opacity var(--duration-sm) var(--ease-out)" }} />`
    expect(rules("panel.tsx", screen)).toEqual([])
    // A comment is blanked, but a string that looks like one is not.
    const real = `
      const css = "transition: all 1s // not a comment"
      const Glow = styled.div\`
        /* a comment in CSS text */
        animation: glow 400ms linear infinite; // ${"$"}{note}
      \``
    expect(rules("glow.tsx", real)).toEqual(["no-transition-all", "raw-motion", "raw-motion"])
  })

  it("keeps eluan-ignore working once comments are blanked", () => {
    const screen = `
      const styles = stylex.create({
        // eluan-ignore: matches the vendor's widget
        fade: { transitionDuration: "300ms" },
        slide: { transitionDuration: "300ms" }, // eluan-ignore: same widget

        glow: { animationDuration: "2s" },
      })`
    expect(checkSource("panel.tsx", screen).map((finding: Finding) => finding.line)).toEqual([7])
  })

  it("doesn't read TypeScript types as motion values", () => {
    const screen = `
      type Props = { transition: "all" | "colors"; animation: "ease-in" | "pop" }
      type Easing =
        | { animation: "ease-in-out" }
        | { animation: "ease-out" }
      export interface Options {
        transition: "all"
        animation: "ease-in"
      }
      function Box({ transition }: { transition: "all" | "none" }) { return null }
      const styles = stylex.create({ box: { transition: "all var(--duration-sm) var(--ease-out)" } })`
    expect(checkSource("box.tsx", screen).map((finding: Finding) => [finding.line, finding.rule])).toEqual([
      [11, "no-transition-all"],
    ])
    // A type alias that ends in a generic's `>` ends at its line.
    const story = `
      type Story = StoryObj<typeof meta>

      const Link = () => <a style={{ transitionDuration: "150ms" }} />`
    expect(rules("link.stories.tsx", story)).toEqual(["raw-motion"])
  })

  it("leaves the reduced-motion reset and sub-millisecond durations alone", () => {
    const css = `
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          transition: all 200ms ease-in;
        }
      }
      @media (prefers-reduced-motion: no-preference) {
        .fade { transition: opacity 300ms ease-in-out; }
      }
      .snap { transition-duration: 1ms; }`
    expect(checkSource("app.css", css).map((finding: Finding) => [finding.line, finding.rule])).toEqual([
      [11, "raw-motion"],
      [11, "raw-motion"],
    ])
    const screen = `
      const styles = stylex.create({
        fade: { transitionDuration: { default: "var(--duration-sm)", "@media (prefers-reduced-motion: reduce)": "0.01ms" } },
      })
      const Reset = createGlobalStyle\`
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; transition: none 200ms !important; }
        }
      \``
    expect(rules("reset.tsx", screen)).toEqual([])
  })

  it("honours an eluan-ignore on the line a multi-line value starts", () => {
    const css = `
      .fade {
        /* eluan-ignore: the vendor's carousel needs this exact timing */
        transition:
          opacity 300ms ease-in-out,
          transform 300ms ease-in-out;
      }
      .slide {
        transition:
          transform 300ms ease-in-out;
      }`
    // A stylesheet's finding is reported on the property's line.
    expect(checkSource("app.css", css).map((finding: Finding) => [finding.line, finding.rule])).toEqual([
      [9, "raw-motion"],
      [9, "raw-motion"],
    ])
    const screen = `
      const styles = stylex.create({
        fade: {
          // eluan-ignore: the vendor's carousel
          transitionTimingFunction: {
            ":hover": "var(--ease-out)",
            default: "ease-in-out",
          },
        },
        slide: {
          transitionTimingFunction: {
            ":hover": "var(--ease-out)",
            default: "ease-in-out",
          },
        },
      })`
    // A script's finding is reported on the value's line (13), and the
    // ignore above \`fade\`'s property covers its value two lines down.
    expect(checkSource("panel.tsx", screen).map((finding: Finding) => finding.line)).toEqual([13])
  })

  it("ignores motion-looking keys that are JS expressions or JSX text", () => {
    const screen = `
      export const Panel = ({ isOpen }) => (
        <div className={cx({ transition: isOpen, animation: all })}>
          <p>The transition: 200ms ease-out</p>
          <p>Animation: all 2s</p>
        </div>
      )`
    expect(rules("panel.tsx", screen)).toEqual([])
  })

  it("reads past a var() fallback with nested parentheses", () => {
    const css = `
      .slow { transition-duration: var(--d, calc(1s * 2)); }
      .fade { transition: opacity var(--d, calc(1s * 2)) var(--ease-out), scale 300ms ease-in; }`
    expect(checkSource("app.css", css).map((finding: Finding) => [finding.line, finding.rule])).toEqual([
      [3, "raw-motion"],
      [3, "raw-motion"],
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
