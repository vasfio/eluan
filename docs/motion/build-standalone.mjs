// Inlines Eluan's built stylesheet into specimen.html so the page can be sent
// or opened anywhere as one file. Run after `pnpm build`:
//   node docs/motion/build-standalone.mjs
import { readFileSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(resolve(here, "specimen.html"), "utf8")
const link = /<link rel="stylesheet" href="([^"]+)" data-inline>/
const href = html.match(link)?.[1]
if (!href) throw new Error("specimen.html: stylesheet link not found")
const css = readFileSync(resolve(here, href), "utf8")
const out = resolve(here, "specimen.standalone.html")
writeFileSync(out, html.replace(link, () => `<style>${css}</style>`))
console.log(`wrote ${out} (${Math.round((html.length + css.length) / 1024)} KB)`)
