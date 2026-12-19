// Shared token reading for the skills scripts: parses packages/tokens/src/*.css
// and resolves values against a theme/mode/spacing/curves/typeset context.
// Run the scripts from the repo root.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SCHEMA_GROUPS } from "../../lint-tokens.mjs";

export const TOKENS = "packages/tokens/src";

// Returns [{ selector, media, decls: Map }] for top-level rules and rules inside @media.
function parseCss(text) {
  // Comments and @import lines out first: an @import before the first rule
  // would otherwise be read as part of that rule's selector
  const src = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import[^;]+;/g, "");
  const rules = [];
  const walk = (s, media) => {
    let i = 0;
    while (i < s.length) {
      const open = s.indexOf("{", i);
      if (open === -1) break;
      const selector = s.slice(i, open).trim().replace(/^[;\s]+/, "");
      let depth = 1;
      let j = open + 1;
      while (j < s.length && depth) {
        if (s[j] === "{") depth++;
        else if (s[j] === "}") depth--;
        j++;
      }
      const body = s.slice(open + 1, j - 1);
      if (selector.startsWith("@media")) walk(body, selector);
      else if (!selector.startsWith("@")) {
        const decls = new Map();
        for (const m of body.matchAll(/(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g)) decls.set(m[1], m[2].trim());
        rules.push({ selector, media, decls });
      }
      i = j;
    }
  };
  walk(src, null);
  return rules;
}

export const files = Object.fromEntries(
  readdirSync(TOKENS)
    .filter((f) => f.endsWith(".css"))
    .map((f) => [f, parseCss(readFileSync(join(TOKENS, f), "utf8"))]),
);

export const block = (file, selector, media = null) => {
  const r = files[file]?.find((x) => x.selector.includes(selector) && x.media === media);
  return r ? r.decls : new Map();
};

// Every rule in a file whose selector includes `selector`, merged in source order.
export const blocks = (file, selector, media = null) => {
  const out = new Map();
  for (const r of files[file] ?? []) {
    if (r.selector.includes(selector) && r.media === media) r.decls.forEach((v, k) => out.set(k, v));
  }
  return out;
};

// Default context, in cascade order.
export function context({ mode = "light", spacing = "standard", curves = "sweeping", typeset = null } = {}) {
  const ctx = new Map();
  const add = (m) => m.forEach((v, k) => ctx.set(k, v));
  add(block("primitives.css", ":root"));
  add(block("modes.css", `[data-mode="${mode}"]`));
  add(block("themes.css", ":root"));
  add(block("themes.css", '[data-theme="eluan"]'));
  add(block("spacing.css", `[data-spacing="${spacing}"]`));
  add(blocks("curves.css", ":root"));
  add(block("curves.css", `[data-curves="${curves}"]`));
  // Full motion: the media query and [data-motion] overrides are left out.
  add(blocks("motion.css", ":root"));
  // :root in typeset.css is several rules: the fluid scale, then the size aliases
  add(blocks("typeset.css", ":root"));
  if (typeset) add(block("typeset.css", `[data-typeset="${typeset}"]`));
  add(blocks("styles.css", ":root"));
  if (mode === "dark") add(block("styles.css", '[data-mode="dark"]'));
  return ctx;
}

// var(--x) and var(--x, fallback); a fallback may itself hold one level of
// parentheses (var(--a, var(--b))). Whitespace is collapsed so a value written
// across lines reads as one.
function resolve(ctx, value, seen = new Set()) {
  return value
    .replace(/var\((--[a-zA-Z0-9-]+)(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g, (_, name, fallback) => {
      if (seen.has(name)) return name;
      const v = ctx.get(name);
      if (v === undefined) return fallback === undefined ? name : resolve(ctx, fallback, seen);
      return resolve(ctx, v, new Set([...seen, name]));
    })
    .replace(/\s+/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")");
}

const remToPx = (v) =>
  v.replace(/(-?\d*\.?\d+)rem\b/g, (_, n) => `${+(parseFloat(n) * 16).toFixed(2)}px`);

export const DEFAULT = context();

// The mode alias a token points to, e.g. "--backgrounds-primary", or null.
export const alias = (name) => {
  const raw = DEFAULT.get(`--${name}`);
  const m = raw?.match(/^var\((--[a-zA-Z0-9-]+)\)$/);
  return m ? m[1] : null;
};

export const value = (name, ctx = DEFAULT) => remToPx(resolve(ctx, `var(--${name})`));

const STEP_ORDER = ["6", "5", "4", "3", "2", "1", "0", "neg1", "neg2", "neg3"];
const SCALE_ORDER = ["xxs", "xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl"];
export const steps = STEP_ORDER;
export const scaleSort = (a, b, prefix) =>
  SCALE_ORDER.indexOf(a.slice(prefix.length)) - SCALE_ORDER.indexOf(b.slice(prefix.length));

// The semantic colour families, in display order: the schema's role families
// (scripts/lint-tokens.mjs is the one list), with action split by button.
const ACTION_ORDER = ["primary", "secondary", "tertiary", "ghost", "neutral"];
export const COLOUR_FAMILIES = SCHEMA_GROUPS.roles.flatMap((f) =>
  f === "action" ? ACTION_ORDER.map((a) => `action-${a}`) : [f],
);
export const themeNames = [...block("themes.css", '[data-theme="eluan"]').keys()].map((k) => k.slice(2));
export const modeNames = [...block("modes.css", '[data-mode="light"]').keys()].map((k) => k.slice(2));
export const spacingNames = [...block("spacing.css", '[data-spacing="standard"]').keys()].map((k) => k.slice(2));
export const curveNames = [...block("curves.css", '[data-curves="slight"]').keys()]
  .map((k) => k.slice(2))
  // The xxs … xl scale only: --curves-container-base/-step are the parts --curves-container is built from
  .filter((n) => n.startsWith("curves-") && !n.startsWith("curves-container"));
// --font-size-xs … and their line heights and tracking: the names components use
export const typeAliasNames = [...blocks("typeset.css", ":root").keys()]
  .map((k) => k.slice(2))
  .filter((n) => /^(font-size|line-height|letter-spacing)-(?!step-)/.test(n));
// Tokens derived from the theme and the mode (styles.css): the page ground,
// the raised, recessed and filled controls, the focus colour.
export const derivedNames = [...blocks("styles.css", ":root").keys()].map((k) => k.slice(2));

// Family tokens mostly live in themes.css; the few that differ by mode
// (the inverse container) are declared per mode in modes.css, and the
// derived ones (every Button variant's accent and ink tokens but the
// primary's) in styles.css.
const familyNames = [
  ...themeNames,
  ...modeNames.filter((n) => !themeNames.includes(n)),
  ...derivedNames.filter((n) => !themeNames.includes(n) && !modeNames.includes(n)),
];

// Semantic colour tokens in display order (families, the page ground and the
// scrim, then dataviz). A per-mode mix knob (-mix), and a variant's sheen or
// shadow (-sheen, -shadow: a gradient and a box-shadow) are not colours;
// look.md lists the last two.
export const colourNames = () =>
  COLOUR_FAMILIES.flatMap((f) =>
    familyNames.filter((n) => n.startsWith(`${f}-`) && !/-(mix|sheen|shadow)$/.test(n)),
  )
    .concat(familyNames.filter((n) => n === "backgrounds-page" || n === "backgrounds-overlay"))
    .concat(themeNames.filter((n) => n.startsWith("dataviz-")));

export const densityValue = (name) => {
  const std = value(name);
  const c = value(name, context({ spacing: "compact" }));
  const w = value(name, context({ spacing: "wide" }));
  return `${std} (compact ${c}, wide ${w})`;
};
export const curvesValue = (name) => {
  const s = value(name);
  const sharp = value(name, context({ curves: "sharp" }));
  const slight = value(name, context({ curves: "slight" }));
  return `${s} (sharp ${sharp}, slight ${slight})`;
};
// --curves-container also steps with density: a px value per corner style at standard, then compact and wide
export const curvesContainer = (curves = "sweeping", spacing = "standard") => {
  const ctx = context({ curves, spacing });
  const px = (n) => parseFloat(value(n, ctx));
  return `${px("curves-container-base") + Number(ctx.get("--spacing-density-step") ?? 0) * px("curves-container-step")}px`;
};
export const curvesContainerValue = () =>
  `${curvesContainer("sweeping", "standard")} (sharp ${curvesContainer("sharp", "standard")}, slight ${curvesContainer("slight", "standard")}; compact ${curvesContainer("sweeping", "compact")}, wide ${curvesContainer("sweeping", "wide")})`;
export const fluidRange = (name) => [
  value(name, context({ typeset: "small" })),
  value(name, context({ typeset: "large" })),
];

// Every custom property defined anywhere in the token CSS, without the leading dashes.
export const allNames = () => {
  const names = new Set();
  for (const rules of Object.values(files)) for (const r of rules) for (const k of r.decls.keys()) names.add(k.slice(2));
  return [...names].sort();
};
