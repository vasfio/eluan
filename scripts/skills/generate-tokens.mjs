#!/usr/bin/env node
// Rewrites the token tables between <!-- tokens:start --> and <!-- tokens:end -->
// in skills/eluan/foundations/*.md from packages/tokens/src/*.css, and refreshes
// tokens.names in skills/eluan/.inventory.json.
// Values resolve against the default context: theme eluan, mode light,
// spacing standard, curves sweeping, fluid typeset. Hand-edited "Use for" cells
// are kept; new tokens get a default description.
// Usage: node scripts/skills/generate-tokens.mjs [--check]

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import {
  alias, allNames, block, blocks, colourNames, curveNames, curvesValue, densityValue, fluidRange, lookNames,
  scaleSort, spacingNames, steps, surfaceRadiusValue, themeNames, typeAliasNames, value, context,
  TOKENS,
} from "./lib/tokens.mjs";

const SKILL = "skills/eluan";
const CHECK = process.argv.includes("--check");

const colourValue = (name) => {
  const a = alias(name);
  const light = value(name);
  const dark = value(name, context({ mode: "dark" }));
  const resolved = light === dark ? light : `${light} / dark ${dark}`;
  return a ? `\`${a}\` → ${resolved}` : resolved;
};
const fluidValue = (name) => {
  const [small, large] = fluidRange(name);
  return `${small} → ${large}, fluid`;
};

// Elevation levels are stacks of shadows built from the mode's own colours, so
// the table says what each is made of rather than printing the stack.
const ELEVATION = [
  ["1", "ring, contact shadow, one soft shadow"],
  ["2", "ring, contact shadow, two soft shadows"],
  ["3", "ring and three shadows, the widest 40px"],
  ["4", "ring and three shadows, the widest 72px"],
  ["control", "ring, contact shadow, a soft drop"],
  ["control-solid", "light on the top edge, contact shadow, a soft drop"],
  ["thumb", "ring, a tight contact shadow and drop"],
  ["well", "inset contact shadow; an inset ring in dark"],
  ["field", "a light inset contact shadow"],
  ["shade", "`--foregrounds-primary` / dark: `--color-neutral-950`, darkened"],
];
const ELEVATION_USE = {
  "elevation-1": "A card you raise on purpose with `elevation=\"sm\"`",
  "elevation-2": "A card raised further, or a clickable card on hover",
  "elevation-3": "Menus, popovers and toasts",
  "elevation-4": "Dialogs, sheets and anything over a scrim",
  "elevation-control": "A raised control: buttons, select triggers, the selected segment",
  "elevation-control-solid": "A filled control: the destructive button",
  "elevation-thumb": "The knob of a switch or slider",
  "elevation-well": "A sunken track: segmented control, slider, switch",
  "elevation-field": "A sunken field you type into",
  "elevation-shade": "The colour every shadow is cast in; follows the theme's neutral ramp",
};

// The look's tokens in reading order: ground, flat, raised, lit, recessed, focus
const LOOK = [
  "shell-ground",
  "surface-bg", "surface-border", "surface-shadow", "nav-active-bg", "item-selected-bg", "item-selected-fg",
  "control-bg", "control-bg-hover", "control-shadow", "control-thumb-bg", "control-thumb-shadow",
  "control-solid-sheen", "control-solid-shadow",
  "control-well-bg", "control-well-fg", "control-well-shadow", "control-field-bg", "control-field-border", "control-field-shadow",
  "control-focus-border", "control-focus-ring", "focus-ring",
].filter((n) => lookNames.includes(n));
const LOOK_VALUE = {
  "control-solid-sheen": "a faint light from the top edge down",
  "control-solid-shadow": "top-edge light, a dark lip and a glow, all in the accent",
  "control-focus-ring": "a 3px ring of the accent at 18%",
  "item-selected-bg": "between `--backgrounds-tertiary` and `--backgrounds-quaternary`",
  "control-well-bg": "`--backgrounds-tertiary` / dark: the ground, darkened",
  "control-well-fg": "`--foregrounds-secondary` / dim and dark `--interactive-fg-alt`",
  "control-field-bg": "`--backgrounds-primary` / dark: the ground, darkened",
};
const lookValue = (n) => {
  if (LOOK_VALUE[n]) return LOOK_VALUE[n];
  const raw = (ctx) => ctx.get(`--${n}`)?.match(/^var\((--[a-z0-9-]+)\)$/)?.[1];
  const light = raw(context());
  const dark = raw(context({ mode: "dark" }));
  if (!light) return value(n);
  return light === dark || !dark ? `\`${light}\`` : `\`${light}\` / dark \`${dark}\``;
};
const LOOK_USE = {
  "shell-ground": "The page behind everything: paper",
  "surface-bg": "Flat surfaces: cards, tables, panels",
  "surface-border": "The hairline around a flat surface",
  "surface-shadow": "None: flat surfaces carry no shadow",
  "nav-active-bg": "The current navigation item",
  "item-selected-bg": "A chosen row, tree node, page or pressed toggle",
  "item-selected-fg": "Text on a chosen row or item",
  "control-bg": "Raised controls: buttons, select triggers, the selected segment",
  "control-bg-hover": "A raised control on hover",
  "control-shadow": "The soft shadow under a raised control",
  "control-thumb-bg": "Switch and slider thumbs",
  "control-thumb-shadow": "The shadow under a thumb",
  "control-solid-sheen": "The primary button only",
  "control-solid-shadow": "The primary button only",
  "control-well-bg": "Recessed tracks: segmented control, switch, slider",
  "control-well-fg": "Labels in a track that are not selected: tabs, segments",
  "control-well-shadow": "The inset shadow of a track",
  "control-field-bg": "Recessed fields: inputs, textareas, search",
  "control-field-border": "A field's border at rest",
  "control-field-shadow": "The inset shadow of a field",
  "control-focus-border": "A focused field's border: the accent",
  "control-focus-ring": "The soft ring around a focused field",
  "focus-ring": "Keyboard focus outline on every other control; components draw it",
};

// Motion: every token motion.css declares at :root, in source order (durations,
// curves, amounts, then the recipe-level values). The value cell adds what
// reduced motion and data-motion="none" change it to; the "Use for" default is
// the comment beside the declaration.
const MOTION_CSS = readFileSync(join(TOKENS, "motion.css"), "utf8");
const MOTION_USE = Object.fromEntries(
  [...MOTION_CSS.matchAll(/--([a-z0-9-]+)\s*:[^;]+;[ \t]*\/\*\s*(.*?)\s*\*\//g)].map(([, n, c]) => [
    n,
    c[0].toUpperCase() + c.slice(1),
  ]),
);
// A comment that only continues the line above it ("...and closing").
MOTION_USE["motion-collapse-close-duration"] = "An accordion or collapsible closing";
const motionNames = () => [...blocks("motion.css", ":root").keys()].map((k) => k.slice(2));
const motionValue = (name) => {
  const full = value(name);
  const reduced = block("motion.css", '[data-motion="reduced"]').get(`--${name}`) ?? full;
  const none = block("motion.css", '[data-motion="none"]').get(`--${name}`) ?? reduced;
  const notes = [];
  if (reduced !== full) notes.push(`reduced ${reduced}`);
  if (none !== reduced) notes.push(`none ${none}`);
  return notes.length ? `${full} (${notes.join(", ")})` : full;
};

const GROUPS = {
  "colour.md": () => colourNames().map((n) => [n, colourValue(n)]),
  "typography.md": () => [
    ...themeNames.filter((n) => n.startsWith("font-")).map((n) => [n, value(n).split(",")[0]]),
    ...["font-size-", "line-height-", "letter-spacing-"].flatMap((p) =>
      typeAliasNames
        .filter((n) => n.startsWith(p))
        .sort((a, b) => scaleSort(a, b, p))
        .map((n) => [n, `\`${alias(n)}\``]),
    ),
    ...["font-size-step-", "line-height-step-", "letter-spacing-step-"].flatMap((p) =>
      steps.map((s) => `${p}${s}`).map((n) => [n, p === "font-size-step-" ? fluidValue(n) : value(n)]),
    ),
  ],
  "spacing.md": () =>
    ["spacing-", "size-"].flatMap((p) =>
      spacingNames
        .filter((n) => n.startsWith(p))
        .sort((a, b) => scaleSort(a, b, p))
        .map((n) => [n, densityValue(n)]),
    ),
  "radius.md": () => [
    ["control-radius", "`--radius-radius-full`: a capsule in every corner style"],
    ["control-radius-multiline", "half of `--size-lg`: the capsule's corner at one line's height"],
    ["surface-radius", surfaceRadiusValue()],
    ...curveNames.sort((a, b) => scaleSort(a, b, "curves-")).map((n) => [n, curvesValue(n)]),
    ["radius-radius-full", value("radius-radius-full")],
  ],
  "look.md": () => LOOK.map((n) => [n, lookValue(n)]),
  "iconography.md": () =>
    ["size-xxs", "size-xs", "size-sm", "size-md"].map((n) => [n, densityValue(n)]),
  "theming.md": () => [
    ...themeNames.filter((n) => n.startsWith("color-neutral-")).map((n) => [n, colourValue(n)]),
    ...themeNames.filter((n) => n.startsWith("font-")).map((n) => [n, value(n).split(",")[0]]),
  ],
  "elevation.md": () => ELEVATION.map(([n, v]) => [`elevation-${n}`, v]),
  "motion.md": () => motionNames().map((n) => [n, motionValue(n)]),
};

// ---------- Default "Use for" text ----------

const SUFFIX = {
  bg: "background", fg: "text and icons", border: "border",
  "bg-alt": "subtle alternate background", "fg-alt": "muted text and icons", "border-alt": "subtle border",
  "bg-hover": "background on hover", "bg-active": "background while pressed",
  "bg-selected": "background when selected", "bg-disabled": "background when disabled",
  "fg-hover": "text on hover", "fg-active": "text while pressed", "fg-selected": "text when selected",
  "fg-disabled": "text when disabled", "border-hover": "border on hover", "border-disabled": "border when disabled",
  "bg-inverse": "background on an inverse surface", "fg-inverse": "text on an inverse surface",
  "border-inverse": "border on an inverse surface", "fg-strong": "high-emphasis text",
  "bg-alt2": "second alternate background", "fg-readonly": "text when read-only",
};
const FAMILY = {
  container: "Surfaces (cards, panels, popovers)", interactive: "Inputs and selectable items",
  "action-primary": "Primary actions", "action-secondary": "Secondary (outline) actions",
  "action-tertiary": "Tertiary (ghost) actions", "action-neutral": "Neutral actions (the `secondary` button)",
  destructive: "Destructive status and actions",
  cautionary: "Caution status (the `caution` tone)", positive: "Positive status",
  informative: "Informative status", important: "Important status",
};
function defaultUse(name) {
  if (LOOK_USE[name] && lookNames.includes(name) && name !== "focus-ring") return LOOK_USE[name];
  if (name === "control-radius") return "Every control: buttons, inputs, selects, chips, nav items";
  if (name === "control-radius-multiline") return "A control taller than one line: textarea, dropzone";
  if (name === "surface-radius") return "Cards, tables, dialogs, panels";
  if (name === "focus-ring") return "Keyboard focus outline; components draw it, don't restyle it";
  if (name === "overlay-bg") return "Scrim behind modal overlays";
  if (name === "tooltip-bg") return "Tooltip background";
  if (name.startsWith("dataviz-")) return "Charts only: series colour";
  if (name.startsWith("color-neutral-")) return "Theme's neutral ramp; modes derive backgrounds and foregrounds from it";
  if (name === "font-heading") return "Headings";
  if (name === "font-body") return "Body text and UI";
  if (name === "font-mono") return "Code and tabular figures";
  if (name.startsWith("font-size-step-")) return "Type step; apply with its line-height and letter-spacing";
  if (name.startsWith("line-height-step-")) return "Line height paired with the same step";
  if (name.startsWith("letter-spacing-step-")) return "Tracking paired with the same step";
  if (name.startsWith("font-size-")) return "Type size alias components use; the same in every density";
  if (name.startsWith("line-height-")) return "Line height for the same-named --font-size-* alias";
  if (name.startsWith("letter-spacing-")) return "Tracking for the same-named --font-size-* alias";
  if (name.startsWith("spacing-")) return "Gap, padding, margin";
  if (name.startsWith("size-")) return "Control height, icon size";
  if (ELEVATION_USE[name]) return ELEVATION_USE[name];
  if (MOTION_USE[name]) return MOTION_USE[name];
  if (name.startsWith("curves-")) return "Corner radius";
  if (name === "radius-radius-full") return "Pills and circles only";
  for (const f of Object.keys(FAMILY).sort((a, b) => b.length - a.length)) {
    if (name.startsWith(`${f}-`)) {
      const s = name.slice(f.length + 1);
      return `${FAMILY[f]}: ${SUFFIX[s] ?? s}`;
    }
  }
  return "";
}

// ---------- Rewrite ----------

const START = "<!-- tokens:start -->";
const END = "<!-- tokens:end -->";
const HEADER = "| Token | Value (default theme) | Use for |\n| --- | --- | --- |";

function rewrite(file, rows) {
  const text = readFileSync(file, "utf8");
  const s = text.indexOf(START);
  const e = text.indexOf(END);
  if (s === -1 || e === -1) return null;
  const existing = new Map();
  for (const m of text.slice(s, e).matchAll(/^\| `--([a-z0-9-]+)` \| .*? \| (.*) \|$/gm)) existing.set(m[1], m[2]);
  const body = rows.length
    ? rows.map(([n, v]) => `| \`--${n}\` | ${v} | ${existing.get(n) || defaultUse(n)} |`).join("\n")
    : "| _No tokens yet_ | | Follow the rules above |";
  const next = `${text.slice(0, s)}${START}\n${HEADER}\n${body}\n${text.slice(e)}`;
  return next === text ? null : next;
}

let changed = 0;
for (const [f, rowsFn] of Object.entries(GROUPS)) {
  const p = join(SKILL, "foundations", f);
  if (!existsSync(p)) continue;
  const next = rewrite(p, rowsFn());
  if (next) {
    changed++;
    if (CHECK) console.error(`stale: ${p}`);
    else writeFileSync(p, next);
  }
}

const invPath = join(SKILL, ".inventory.json");
if (existsSync(invPath)) {
  const inv = JSON.parse(readFileSync(invPath, "utf8"));
  const sorted = allNames();
  if (JSON.stringify(sorted) !== JSON.stringify(inv.tokens?.names)) {
    changed++;
    if (CHECK) console.error(`stale: ${invPath} tokens.names`);
    else {
      inv.tokens.names = sorted;
      writeFileSync(invPath, JSON.stringify(inv, null, 2) + "\n");
    }
  }
}

console.log(CHECK ? `${changed} stale file(s)` : `${changed} file(s) updated`);
if (CHECK && changed) process.exit(1);
