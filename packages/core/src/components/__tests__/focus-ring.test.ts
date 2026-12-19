import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync } from "fs"
import path from "path"

// StyleX emits `:focus` and `:focus-visible` rules at the same specificity in
// the same layer, with `:focus` after `:focus-visible`. A reset such as
// `":focus": { outlineStyle: "none" }` therefore beats the ring declared under
// `":focus-visible"`, and keyboard focus shows nothing. Components rely on the
// `:focus-visible` rule alone (it never matches a mouse click on a button).
describe("focus rings", () => {
  const dir = path.resolve(__dirname, "..")
  const sources = readdirSync(dir)
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".stories.tsx"))
    .map((file) => [file, readFileSync(path.join(dir, file), "utf8")] as const)

  it("no component resets the outline on plain :focus", () => {
    const offenders = sources
      .filter(([, source]) =>
        /":focus":\s*\{[^}]*outline(Style|Width|Color)?:/.test(source)
      )
      .map(([file]) => file)
    expect(offenders).toEqual([])
  })
})
