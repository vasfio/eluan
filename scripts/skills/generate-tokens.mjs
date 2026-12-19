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
  alias, allNames, block, blocks, colourNames, curveNames, curvesValue, densityValue, fluidRange,
  scaleSort, spacingNames, steps, curvesContainerValue, themeNames, typeAliasNames, value, context,
  TOKENS,
} from "./lib/tokens.mjs";

const SKILL = "skills/eluan";
const CHECK = process.argv.includes("--check");

const colourValue = (name) => {
  // A colour-mix across lines, or a mix of the accent: say what it is made of instead.
  if (LOOK_VALUE[name]) return LOOK_VALUE[name];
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
  ["card-sm", "ring, a firm contact shadow and one soft shadow"],
  ["card-md", "ring, a firm contact shadow and two soft shadows, the widest 28px"],
  ["card-lg", "ring, a firm contact shadow and two soft shadows, the widest 56px"],
  ["control", "ring and one light drop, 0 1px 2px"],
  ["control-solid", "light on the top edge and one light drop, 0 1px 2px; no ring"],
  ["thumb", "ring, a tight contact shadow and drop"],
  ["well", "inset contact shadow; an inset ring in dark"],
  ["field", "a light inset contact shadow"],
  ["control-sheen", "a gradient from white 6% at the top to black 4% at the bottom"],
  ["control-solid-sheen", "a gradient from white 14% at the top to black 8% at the bottom"],
  ["focus", "a 3px halo of `--interactive-border-focus` at 22%"],
  ["shade", "`--foregrounds-primary` / dark: `--color-neutral-950`, darkened"],
];
const ELEVATION_USE = {
  "elevation-1": "A panel that lifts off the page by a hairline",
  "elevation-2": "The tooltip; a surface a step above a panel",
  "elevation-3": "Menus, popovers and toasts",
  "elevation-4": "Dialogs, sheets and anything over a scrim",
  "elevation-card-sm": "A card raised with `elevation=\"sm\"`",
  "elevation-card-md": "A card raised with `elevation=\"md\"`; a clickable card while pressed",
  "elevation-card-lg": "A card raised with `elevation=\"lg\"`; a clickable card on hover",
  "elevation-control": "A raised control: buttons, select triggers, the selected segment",
  "elevation-control-solid": "A control that draws its own edge: filled and bordered buttons",
  "elevation-thumb": "The knob of a switch",
  "elevation-well": "A sunken track: segmented control, slider, switch",
  "elevation-field": "A sunken field you type into",
  "elevation-control-sheen": "The top-to-bottom sheen on a raised button (not the flat tertiary tint)",
  "elevation-control-solid-sheen": "The sheen on a filled button: primary and destructive",
  "elevation-focus": "The soft ring around a focused field",
  "elevation-shade": "The colour every shadow is cast in; follows the theme's neutral ramp",
};

// The tokens each role reads, in reading order: ground, flat, raised, filled,
// recessed, focus. Every one is in a schema family; the derived ones are
// declared in styles.css, the shadows in modes.css.
const LOOK = [
  "backgrounds-page",
  "interactive-bg-current", "interactive-bg-selected", "interactive-fg-selected",
  "interactive-bg-raised", "interactive-bg-raised-hover", "elevation-control", "elevation-control-sheen",
  "interactive-bg-thumb", "elevation-thumb",
  "elevation-control-solid-sheen", "elevation-control-solid", "action-primary-border", "destructive-solid-border",
  "action-secondary-fg", "action-secondary-border", "action-secondary-bg", "action-secondary-bg-hover", "action-secondary-bg-active",
  "action-secondary-sheen", "action-secondary-shadow",
  "action-tertiary-fg", "action-tertiary-bg-base", "action-tertiary-bg", "action-tertiary-bg-hover", "action-tertiary-bg-active",
  "action-tertiary-border", "action-tertiary-border-hover",
  "interactive-bg-well", "interactive-fg-well", "elevation-well",
  "interactive-bg-field", "interactive-border-field", "elevation-field",
  "interactive-border-focus", "elevation-focus",
];
const LOOK_VALUE = {
  "elevation-control": "ring and one light drop, 0 1px 2px",
  "elevation-control-sheen": "a gradient from white 6% at the top to black 4% at the bottom",
  "elevation-control-solid-sheen": "a gradient from white 14% at the top to black 8% at the bottom",
  "elevation-control-solid": "top-edge light and one light 0 1px 2px drop; no ring",
  "elevation-thumb": "ring, a tight contact shadow and drop",
  "elevation-well": "inset contact shadow; an inset ring in dark",
  "elevation-field": "a light inset contact shadow",
  "action-secondary-fg": "the accent mixed 45% toward `--foregrounds-primary`",
  "action-secondary-border": "`--action-secondary-fg`: the label and the border are one colour",
  "action-primary-border": "`--action-primary-bg` mixed 18% toward black",
  "destructive-solid-border": "`--destructive-solid-bg` mixed 18% toward black",
  "action-tertiary-border": "the accent at 24%",
  "action-tertiary-border-hover": "the accent at 40%",
  "action-secondary-bg": "`--interactive-bg-raised` / dark `transparent`: the surface it sits on",
  "action-secondary-sheen": "`--elevation-control-sheen` / dark `none`",
  "action-secondary-shadow": "`--elevation-control-solid` / dark `none`",
  "action-secondary-bg-hover": "the accent at 6% over `--action-secondary-bg`",
  "action-secondary-bg-active": "the accent at 10% over `--action-secondary-bg`",
  "action-tertiary-bg-base": "`--interactive-bg-raised` / dark `transparent`: the surface it sits on",
  "action-tertiary-bg": "the accent at 8% over `--action-tertiary-bg-base`",
  "action-tertiary-bg-hover": "the accent at 12% over `--action-tertiary-bg-base`",
  "action-tertiary-fg": "the accent mixed 45% toward `--foregrounds-primary` (starts out as `--action-secondary-fg`)",
  "action-tertiary-bg-active": "the accent at 16% over `--action-tertiary-bg-base`",
  "elevation-focus": "a 3px halo of `--interactive-border-focus` at 22%",
  "interactive-border-focus": "`--interactive-accent` (else `--action-primary-bg`); dim mixes in black 15%, dark white 40%",
  "interactive-bg-selected": "between `--backgrounds-tertiary` and `--backgrounds-quaternary`",
  "interactive-bg-well": "`--backgrounds-tertiary` / dark: the ground, darkened",
  "interactive-fg-well": "`--foregrounds-secondary` / dim and dark `--interactive-fg-alt`",
  "interactive-bg-field": "`--backgrounds-primary` / dark: the ground, darkened",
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
  "backgrounds-page": "The page behind everything: paper",
  "backgrounds-overlay": "Scrim behind modal overlays",
  "interactive-bg-current": "The current navigation item",
  "interactive-bg-selected": "A chosen row, tree node, page or pressed toggle",
  "interactive-fg-selected": "Text on a chosen row or item",
  "interactive-bg-raised": "Raised controls: buttons, select triggers, the selected segment",
  "interactive-bg-raised-hover": "A raised control on hover",
  "elevation-control": "The ring and light drop under a raised control",
  "interactive-bg-thumb": "Switch thumbs",
  "elevation-thumb": "The shadow under a thumb",
  "elevation-control-solid": "The shadow under a button that draws its own edge: filled or bordered",
  "action-secondary-fg": "Text on the secondary button",
  "action-tertiary-fg": "Text on the tertiary button",
  "action-secondary-border": "The secondary button's border, the same colour as its label",
  "action-primary-border": "The 1px edge of the primary button, under its sheen",
  "destructive-solid-border": "The 1px edge of the destructive button, under its sheen",
  "action-tertiary-border": "The tertiary button's 1px edge",
  "action-tertiary-border-hover": "The tertiary button's edge on hover and press",
  "action-secondary-bg": "The secondary button at rest, and what its tints are laid over: the raised fill in light and dim; in dark, nothing, so it takes the surface it sits on",
  "action-secondary-sheen": "The secondary button's sheen: the raised sheen in light and dim, none in dark (flat)",
  "action-secondary-shadow": "The secondary button's drop: the solid control's in light and dim, none in dark (flat)",
  "action-secondary-bg-hover": "The secondary button on hover",
  "action-secondary-bg-active": "The secondary button while pressed",
  "action-tertiary-bg-base": "What the tertiary button's tints are laid over: the raised fill in light and dim; in dark, nothing, so they lie over the surface it sits on (no component reads it)",
  "action-tertiary-bg": "The tertiary button's fill",
  "action-tertiary-bg-hover": "The tertiary button on hover",
  "action-tertiary-bg-active": "The tertiary button while pressed",
  "interactive-bg-well": "Recessed tracks: segmented control, switch, slider",
  "interactive-fg-well": "Labels in a track that are not selected: tabs, segments",
  "elevation-well": "The inset shadow of a track",
  "interactive-bg-field": "Recessed fields: inputs, textareas, search",
  "interactive-border-field": "A field's border at rest",
  "elevation-field": "The inset shadow of a field",
  "interactive-border-focus": "Keyboard focus: every control's outline and a focused field's border; components draw it",
  "interactive-accent": "The theme's second accent; keyboard focus derives from it",
  "action-ghost-fg": "The ghost button's text and icons",
  "action-ghost-fg-hover": "The ghost button's text on hover",
  "action-ghost-bg-hover": "The ghost button on hover",
  "interactive-bg-inverse-hover": "An ink-filled control on hover: a completed step",
  "container-bg-inverse": "The inverse surface: the tooltip. Ink in light and dim, near-white in dark",
  "container-fg-inverse": "Text on the inverse surface",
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
    ...curveNames.sort((a, b) => scaleSort(a, b, "curves-")).map((n) => [n, curvesValue(n)]),
    ["curves-container", curvesContainerValue()],
    ["curves-control", "`--radius-radius-full`: a capsule in every corner style"],
    ["curves-control-multiline", "half of `--size-lg`: the capsule's corner at one line's height"],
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
  "action-primary": "Primary actions", "action-secondary": "The Secondary button (accent-tinted)",
  "action-tertiary": "The Tertiary button (accent tint)", "action-ghost": "The Ghost button (ink, no fill until hovered)",
  "action-neutral": "The Toast's cancel button (Sonner); no Button variant reads it",
  destructive: "Destructive status and actions",
  cautionary: "Caution status (the `caution` tone)", positive: "Positive status",
  informative: "Informative status", important: "Important status",
};
function defaultUse(name) {
  if (LOOK_USE[name]) return LOOK_USE[name];
  if (name === "curves-control") return "Every control: buttons, inputs, selects, chips, nav items";
  if (name === "curves-control-multiline") return "A control taller than one line: textarea, dropzone";
  if (name === "curves-container") return "Cards, tables, dialogs, panels";
  if (name.startsWith("destructive-solid-")) return "The solid destructive button";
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
