import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync } from "fs"
import path from "path"

// Every duration, curve and keyframe in @eluan/core lives in motion-shared.ts,
// written as var(--duration-* | --ease-* | --motion-*) from @eluan/tokens'
// motion.css, so reduced motion and data-motion="none" reach every move. A
// component picks a recipe; it never writes `150ms`, a `cubic-bezier()`, an
// easing keyword, its own `stylex.keyframes`, or its own transition or
// animation timing (docs/motion.md, rule 8; motion-shared.ts, rule 1).
describe("motion tokens", () => {
  const dir = path.resolve(__dirname, "..")
  // Comments explain timings in words ("150ms in, 100ms out"); only code counts.
  const stripComments = (source: string) =>
    source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1")
  const sources = readdirSync(dir)
    .filter(
      (file) =>
        /\.(tsx|ts)$/.test(file) &&
        !file.endsWith(".stories.tsx") &&
        file !== "motion-shared.ts"
    )
    .map((file) => [file, stripComments(readFileSync(path.join(dir, file), "utf8"))] as const)

  const offenders = (pattern: RegExp) =>
    sources.filter(([, code]) => pattern.test(code)).map(([file]) => file)

  it("finds the component files", () => {
    expect(sources.length).toBeGreaterThan(50)
  })

  it("no component writes a raw duration", () => {
    // 150ms, 0.2s, 1s … in any string or template. Token names such as
    // --duration-sm or --motion-slide-duration don't match.
    expect(offenders(/(?<![\w-])\d+(\.\d+)?m?s\b/)).toEqual([])
  })

  it("no component writes a curve", () => {
    expect(offenders(/cubic-bezier\(|steps\(|linear\(/)).toEqual([])
    // Easing keywords, outside a token name (var(--ease-out) is fine).
    expect(offenders(/["'`\s:,](ease|ease-in|ease-out|ease-in-out)["'`\s,;]/)).toEqual([])
  })

  it("no component declares its own keyframes or timing", () => {
    expect(offenders(/stylex\.keyframes\(|@keyframes/)).toEqual([])
    expect(
      offenders(
        /\b(transitionDuration|transitionTimingFunction|transitionDelay|animationDuration|animationTimingFunction|animationDelay|animationName)\s*:/
      )
    ).toEqual([])
    // Raw CSS strings injected with <style> (calendar, command, navigation menu).
    expect(offenders(/(^|[\s;{])(transition|animation)(-[a-z-]+)?\s*:/m)).toEqual([])
  })

  it("keeps motion out of the token and global stylesheets, except motion.css", () => {
    const tokens = path.resolve(__dirname, "../../../../tokens/src")
    const sheets = [
      ...readdirSync(tokens)
        .filter((file) => file.endsWith(".css") && file !== "motion.css")
        .map((file) => path.join(tokens, file)),
      path.resolve(__dirname, "../../styles/globals.css"),
    ]
    const found = sheets.filter((file) =>
      /(^|[\s;{])(transition|animation)(-[a-z-]+)?\s*:|@keyframes|cubic-bezier\(/m.test(
        readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
      )
    )
    expect(found.map((file) => path.basename(file))).toEqual([])
  })
})
