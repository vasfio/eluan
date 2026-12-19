#!/usr/bin/env node
// Token schema lint. The single source of truth for which custom-property
// families exist in Eluan: SCHEMA_FAMILIES below. The skills generator
// (scripts/skills/lib/tokens.mjs) imports it from here rather than keeping a
// second list.
//
// It fails, naming the token and the file, when
//   (a) a custom property is DEFINED in packages/tokens/src/**/*.css or
//       packages/core/src/** whose family is not in the schema;
//   (b) a var(--x) READ in packages/core/src is neither defined by the tokens
//       package nor private (--eluan-*) nor third-party (--radix-*, Sonner's);
//   (c) a removed legacy name (LEGACY_NAMES) appears anywhere it scans.
//
// A new family is a schema decision, not a lint fix: agree it first, then add
// it to SCHEMA_FAMILIES here.
//
// Usage: node scripts/lint-tokens.mjs  (run from anywhere; wired into `pnpm lint`)

import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SELF = "scripts/lint-tokens.mjs";

/**
 * The schema's families: the first segment of a token's name
 * (`--interactive-bg-hover` is in `interactive`). Named palettes
 * (`--blazeorange-main`, …) are families too, but they are not listed: any
 * family that names a palette in primitives.css (`--color-<palette>-500`)
 * counts, so adding a palette doesn't need a lint change.
 */
export const SCHEMA_GROUPS = Object.freeze({
  primitives: ["color", "radius", "sizing", "mono", "viewports"],
  // surfaces, text and lines, per mode
  surfaces: ["backgrounds", "foregrounds", "borders"],
  // semantic colour roles, in the order the docs list them
  roles: ["container", "interactive", "action", "destructive", "cautionary", "positive", "informative", "important"],
  dataviz: ["dataviz"],
  // shape, space, size
  shape: ["curves", "spacing", "size"],
  typography: ["font", "line", "letter"],
  motion: ["duration", "ease", "motion"],
  // depth: shadows, sheens and the focus halo
  depth: ["elevation"],
});

export const SCHEMA_FAMILIES = Object.freeze(Object.values(SCHEMA_GROUPS).flat());

/** Component-private variables: set and read inside one component. */
export const PRIVATE_PREFIX = "--eluan-";

/** Variables injected or read by third-party libraries Eluan wraps. */
export const THIRD_PARTY = Object.freeze({
  prefixes: ["--radix-"],
  // Sonner (Toast) reads --border-radius from the toaster's style.
  names: ["--border-radius"],
});

/**
 * Names removed when the look-layer families were folded into the schema,
 * and the --action-* names no Button variant reads (each variant now owns
 * one set: --action-primary-*, -secondary-*, -tertiary-*, -ghost-*).
 * They must not come back, as definitions or reads.
 *
 * A name that was re-valued rather than removed (--action-tertiary-fg was the
 * Ghost button's ink and is now the Tertiary label) can't be linted: it is in
 * the re-valued table of .changeset/action-variant-tokens.md instead.
 */
export const LEGACY_NAMES = Object.freeze([
  "--accent-secondary",
  "--action-secondary-bg-disabled", "--action-secondary-bg-selected",
  "--action-secondary-border-alt", "--action-secondary-border-disabled", "--action-secondary-border-inverse",
  "--action-secondary-fg-active", "--action-secondary-fg-alt", "--action-secondary-fg-disabled",
  "--action-secondary-fg-inverse", "--action-secondary-fg-selected",
  "--action-tertiary-bg-alt", "--action-tertiary-bg-disabled", "--action-tertiary-bg-inverse", "--action-tertiary-bg-selected",
  "--action-tertiary-border-alt", "--action-tertiary-border-disabled", "--action-tertiary-border-inverse",
  "--action-tertiary-fg-active", "--action-tertiary-fg-alt", "--action-tertiary-fg-disabled",
  "--action-tertiary-fg-inverse", "--action-tertiary-fg-selected",
  "--control-accent-bg-active", "--control-accent-bg-hover", "--control-accent-border", "--control-accent-fg",
  "--control-accent-tint", "--control-accent-tint-active", "--control-accent-tint-border",
  "--control-accent-tint-border-hover", "--control-accent-tint-hover",
  "--control-bg", "--control-bg-active", "--control-bg-hover",
  "--control-destructive-border", "--control-primary-border",
  "--control-field-bg", "--control-field-border", "--control-field-shadow",
  "--control-focus-border", "--control-focus-ring",
  "--control-radius", "--control-radius-multiline",
  "--control-shadow", "--control-sheen", "--control-solid-shadow", "--control-solid-sheen",
  "--control-thumb-bg", "--control-thumb-shadow",
  "--control-well-bg", "--control-well-fg", "--control-well-shadow",
  "--density-step",
  "--focus-ring", "--focus-ring-mix",
  "--item-selected-bg", "--item-selected-fg",
  "--nav-active-bg", "--nav-active-shadow",
  "--overlay-bg",
  "--shell-ground",
  "--surface-bg", "--surface-border", "--surface-radius", "--surface-shadow",
  "--tooltip-bg", "--tooltip-fg",
]);

/**
 * Files whose custom properties are data, not Eluan's tokens. Rules (a) and
 * (b) skip them; (c) still applies.
 */
export const EXEMPT_FILES = Object.freeze({
  "packages/core/src/__tests__/eluan-cli.test.ts": "fixture CSS that the eluan CLI's own checks are run against",
  "packages/core/src/components/code-block.stories.tsx": "sample code a CodeBlock story displays as text",
  "packages/core/src/components/__tests__/token-schema.test.ts": "this lint's own test: fabricated tokens",
});

/** Files that may name the legacy tokens: this list and the lint's test. */
const LEGACY_ALLOWED = Object.freeze([SELF, "packages/core/src/components/__tests__/token-schema.test.ts"]);

const SCHEMA_HINT =
  "A new token family needs an explicit schema decision. If one has been made, add the family to " +
  `SCHEMA_FAMILIES in ${SELF}; otherwise use a token from an existing family, or a private --eluan-* variable.`;

const familyOf = (name) => name.replace(/^--/, "").split("-")[0];

const walk = (dir, exts) => {
  let out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === "dist") continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out = out.concat(walk(p, exts));
    else if (exts.some((e) => entry.endsWith(e))) out.push(p);
  }
  return out;
};

/** Strip comments; keeps line numbers by preserving newlines. */
function stripComments(text, isCss) {
  const keepLines = (m) => m.replace(/[^\n]/g, " ");
  let out = text.replace(/\/\*[\s\S]*?\*\//g, keepLines);
  if (!isCss) out = out.replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, pre) => pre + keepLines(m.slice(pre.length)));
  return out;
}

const lineOf = (text, index) => text.slice(0, index).split("\n").length;

/** Custom properties a source declares: `--x:` in CSS, `"--x":` keys and setProperty("--x") in TS. */
export function definitions(text, isCss) {
  const src = stripComments(text, isCss);
  const found = [];
  const rx = isCss
    ? /(?:^|[{;\s])(--[A-Za-z][\w-]*)\s*:/g
    : /(?:["'`](--[A-Za-z][\w-]*)["'`]\s*:)|(?:(?:^|[{;\s])(--[A-Za-z][\w-]*)\s*:(?!:))|(?:setProperty\(\s*["'`](--[A-Za-z][\w-]*))/g;
  for (const m of src.matchAll(rx)) {
    const name = m[1] ?? m[2] ?? m[3];
    found.push({ name, line: lineOf(src, m.index + m[0].indexOf(name)) });
  }
  return found;
}

/** var(--x) reads in a source. */
export function reads(text, isCss) {
  const src = stripComments(text, isCss);
  return [...src.matchAll(/var\(\s*(--[A-Za-z][\w-]*)/g)].map((m) => ({ name: m[1], line: lineOf(src, m.index) }));
}

const isPrivate = (name) => name.startsWith(PRIVATE_PREFIX);
const isThirdParty = (name) => THIRD_PARTY.prefixes.some((p) => name.startsWith(p)) || THIRD_PARTY.names.includes(name);

/** Palette families: every <palette> with a --color-<palette>-<step> in primitives.css. */
export function paletteFamilies(primitivesCss) {
  return new Set([...primitivesCss.matchAll(/--color-([a-z]+)-\d+\s*:/g)].map((m) => m[1]));
}

/**
 * Lint a set of sources. `files` is [{ path, text }] with repo-relative
 * paths. Returns a list of { rule, token, file, line, message }.
 */
export function lintTokens(files, { families = SCHEMA_FAMILIES, palettes = new Set() } = {}) {
  const allowed = new Set([...families, ...palettes]);
  const problems = [];
  const report = (rule, token, file, line, message) => problems.push({ rule, token, file, line, message });

  const tokenFiles = files.filter((f) => f.path.startsWith("packages/tokens/src/") && f.path.endsWith(".css"));
  const coreFiles = files.filter((f) => f.path.startsWith("packages/core/src/"));
  const defined = new Set(tokenFiles.flatMap((f) => definitions(f.text, true).map((d) => d.name)));

  for (const f of [...tokenFiles, ...coreFiles]) {
    if (EXEMPT_FILES[f.path]) continue;
    const isCss = f.path.endsWith(".css");
    for (const { name, line } of definitions(f.text, isCss)) {
      if (isPrivate(name) || isThirdParty(name)) continue;
      if (!allowed.has(familyOf(name))) {
        report("family", name, f.path, line, `${name} is defined in ${f.path}:${line}, but "${familyOf(name)}" is not a schema family. ${SCHEMA_HINT}`);
      }
    }
  }

  for (const f of coreFiles) {
    if (EXEMPT_FILES[f.path]) continue;
    for (const { name, line } of reads(f.text, f.path.endsWith(".css"))) {
      if (defined.has(name) || isPrivate(name) || isThirdParty(name)) continue;
      report("undefined", name, f.path, line, `${name} is read in ${f.path}:${line} but no @eluan/tokens file defines it (a typo or a stale name?). Read a token from packages/tokens/src, or use a private --eluan-* variable.`);
    }
  }

  const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const legacy = new RegExp(`(${LEGACY_NAMES.map(escapeRegExp).join("|")})(?![\\w-])`, "g");
  for (const f of files) {
    if (LEGACY_ALLOWED.includes(f.path)) continue;
    for (const m of f.text.matchAll(legacy)) {
      const line = lineOf(f.text, m.index);
      report("legacy", m[1], f.path, line, `${m[1]} in ${f.path}:${line} is a removed token name. See the old → new table in .changeset/schema-families.md.`);
    }
  }
  return problems;
}

/** The files the lint reads in this repo. */
export function repoFiles(root = ROOT) {
  const rel = (p) => relative(root, p).split(sep).join("/");
  const read = (p) => ({ path: rel(p), text: readFileSync(p, "utf8") });
  const dirs = [
    ["packages/tokens/src", [".css", ".ts"]],
    ["packages/core/src", [".css", ".ts", ".tsx"]],
    ["packages/core/bin", [".mjs"]],
    ["packages/theme-generator/src", [".ts"]],
    ["packages/native/src", [".ts", ".tsx"]],
    [".storybook", [".ts", ".tsx", ".html"]],
    ["scripts", [".mjs"]],
  ];
  return dirs.flatMap(([d, exts]) => {
    try { return walk(join(root, d), exts).map(read); } catch { return []; }
  });
}

export function run(root = ROOT) {
  const files = repoFiles(root);
  const primitives = readFileSync(join(root, "packages/tokens/src/primitives.css"), "utf8");
  return lintTokens(files, { palettes: paletteFamilies(primitives) });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const problems = run();
  for (const p of problems) console.error(`${p.file}:${p.line}  [${p.rule}]  ${p.message}`);
  if (problems.length) {
    console.error(`\nlint-tokens: ${problems.length} problem(s). Schema families: ${SCHEMA_FAMILIES.join(", ")} (+ named palettes).`);
    process.exit(1);
  }
  console.log(`lint-tokens: ok (${SCHEMA_FAMILIES.length} schema families + named palettes)`);
}
