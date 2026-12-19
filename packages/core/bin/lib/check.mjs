// `eluan check`: the mechanical rules from the agent skill, run on an app's
// source. It reads .tsx/.jsx/.ts files and stylesheets and reports the things
// a rule states outright and a pattern match can prove: raw values (colours,
// lengths, durations and curves), `transition: all`, className on Eluan
// components, arithmetic on tokens, primitive tokens, Radix imports,
// hand-sized icons and, with `app: true`, content-page type on app screens.
//
// It can't judge whether a screen looks right. The skill's "Before you finish"
// list covers that.
//
// A finding is skipped when its line, or the line above, carries a comment
// with `eluan-ignore:` and a reason. A motion finding on a value that runs
// over several lines is also skipped by an ignore on (or above) the line its
// property starts on.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const SOURCE_EXT = new Set([".tsx", ".jsx", ".ts", ".js", ".mjs"]);
const STYLE_EXT = new Set([".css"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", ".next", ".wrangler", "coverage", ".git"]);

const COLOUR = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
const HEX_ONLY = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const COLOUR_FN = /\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
const LENGTH = /(?<![\w.-])-?(?:\d+\.?\d*|\.\d+)(px|rem|em)\b/g;
// --backgrounds-page and --backgrounds-overlay are the two backgrounds a consumer
// reads: the page ground and the scrim.
const PRIMITIVE = /var\(\s*(--(?:color-|spacing-space-|backgrounds-(?!page\b|overlay\b)|foregrounds-)[a-z0-9-]*)/g;
const SCALE_TOKEN = /var\(\s*--(?:spacing|size|font-size|line-height|curves)-/;
const STYLE_NUMBER =
  /\b(margin\w*|padding\w*|gap|rowGap|columnGap|(?:min|max)?[wW]idth|(?:min|max)?[hH]eight|top|right|bottom|left|inset\w*|fontSize|borderRadius)\s*:\s*(-?\d+(?:\.\d+)?)\b/g;
// A transition or animation property, as a CSS declaration (`transition-duration:`),
// a quoted key (`"transition-duration":`) or a camelCase key (`transitionDuration:`).
const MOTION_PROP =
  /(?<![\w-])["']?(transition|animation)(-duration|-timing-function|-delay|-property|Duration|TimingFunction|Delay|Property)?["']?\s*:(?!:)/g;
const DURATION = /(?<![\w.-])(\d*\.?\d+)(ms|s)\b/g;
const CURVE_FN = /\b(cubic-bezier|steps)\(([^)]*)\)/;
const CURVE_KEYWORD = /(?<![\w-])(ease-in-out|ease-in|ease-out|step-start|step-end)(?![\w-])/;
// The token package defines the values the motion rules point everyone at.
const TOKEN_FILE = /(?:^|[\\/])(?:@eluan[\\/]tokens|packages[\\/]tokens)[\\/]/;
const CONTENT_ONLY_VARIANTS = new Set(["display", "lead"]);
const SIZED_VARIANTS = new Set(["title", "heading", "subheading"]);

const lineOf = (text, index) => {
  let line = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
};

/** Names a file imports from a package: local name → imported name. */
function importsFrom(text, source) {
  const names = new Map();
  const re = new RegExp(`import\\s+(?:type\\s+)?([^;]*?)\\s+from\\s+["']${source}["']`, "g");
  for (const match of text.matchAll(re)) {
    const braces = match[1].match(/\{([\s\S]*)\}/);
    if (!braces) continue;
    for (const part of braces[1].split(",")) {
      const [imported, local] = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/);
      if (imported) names.set((local ?? imported).trim(), imported.trim());
    }
  }
  return names;
}

/**
 * Every JSX opening tag whose name starts with a capital: its name, where it
 * starts, and its attributes with nested braces blanked, so a `className`
 * inside a callback isn't mistaken for a prop of the tag.
 */
function openingTags(text) {
  const tags = [];
  const re = /<([A-Z][A-Za-z0-9]*(?:\.[A-Za-z0-9]+)*)(?=[\s/>])/g;
  for (const match of text.matchAll(re)) {
    let i = match.index + match[0].length;
    let depth = 0;
    let quote = null;
    let flat = "";
    let raw = "";
    for (; i < text.length; i++) {
      const ch = text[i];
      raw += ch;
      if (quote) {
        if (ch === "\\") {
          raw += text[++i] ?? "";
          flat += depth === 0 ? "  " : "";
          continue;
        }
        if (ch === quote) quote = null;
        flat += depth === 0 ? ch : " ";
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
        flat += depth === 0 ? ch : " ";
      } else if (ch === "{") {
        depth++;
        flat += depth === 1 ? "{" : " ";
      } else if (ch === "}") {
        depth--;
        flat += depth === 0 ? "}" : " ";
      } else if (ch === ">" && depth === 0) {
        break;
      } else {
        flat += depth === 0 ? ch : " ";
      }
    }
    // A generic such as useState<Foo>( or Array<Foo> never reaches a sane end.
    if (raw.length > 4000) continue;
    tags.push({ name: match[1], index: match.index, attrs: flat, raw });
  }
  return tags;
}

/** The contents of each `style={{ … }}` attribute, with its start index. */
function styleObjects(text) {
  const blocks = [];
  for (const match of text.matchAll(/\bstyle=\{\{/g)) {
    let depth = 2;
    let i = match.index + match[0].length;
    const start = i;
    for (; i < text.length && depth > 0; i++) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") depth--;
    }
    blocks.push({ index: start, body: text.slice(start, i) });
  }
  return blocks;
}

/** Each `calc( … )` with its balanced contents. */
function calcs(text) {
  const found = [];
  for (const match of text.matchAll(/\bcalc\(/g)) {
    let depth = 1;
    let i = match.index + match[0].length;
    for (; i < text.length && depth > 0; i++) {
      if (text[i] === "(") depth++;
      else if (text[i] === ")") depth--;
    }
    found.push({ index: match.index, body: text.slice(match.index, i) });
  }
  return found;
}

function tokenFindings(text, add) {
  for (const { index, body } of calcs(text)) {
    if (SCALE_TOKEN.test(body) && /[*/]/.test(body.replace(/var\([^)]*\)/g, ""))) {
      add(index, "token-calc", `${body.replace(/\s+/g, " ")} multiplies or divides a scale token. Pick the nearest step, or use AspectRatio or Grid cols for a size no step covers.`);
    }
  }
  for (const match of text.matchAll(PRIMITIVE)) {
    add(match.index, "primitive-token", `${match[1]} is a primitive or mode-layer token. Use the semantic layer (--container-*, --interactive-*, --action-*, --spacing-*, --size-*).`);
  }
}

const DURATION_TOKENS = [
  [100, "xs"],
  [150, "sm"],
  [200, "md"],
  [280, "lg"],
  [420, "xl"],
];
const CURVE_TOKENS = {
  "0.23,1,0.32,1": "--ease-out",
  "0.77,0,0.175,1": "--ease-in-out",
  "0.32,0.72,0,1": "--ease-sheet",
};
const CURVE_ADVICE =
  "Use var(--ease-out) to enter, leave or press, var(--ease-in-out) to move something already on screen, var(--ease-sheet) for a sheet.";

function durationAdvice(ms, base, suffix) {
  if (suffix === "delay") {
    return "Use calc(n * var(--motion-stagger)) for rows entering in sequence, or a --duration-* token.";
  }
  if (base === "animation" && ms >= 600) {
    return "For a loop use Spinner or Skeleton, or var(--motion-spin-duration) / var(--motion-pulse-duration).";
  }
  const [, step] = DURATION_TOKENS.reduce((best, entry) =>
    Math.abs(entry[0] - ms) < Math.abs(best[0] - ms) ? entry : best,
  );
  return `Use var(--duration-${step}), so reduced motion applies.`;
}

function curveAdvice(name, args) {
  if (name === "cubic-bezier") {
    const token = CURVE_TOKENS[args.replace(/\s+/g, "")];
    return token ? `That is ${token}'s value: use var(${token}).` : CURVE_ADVICE;
  }
  if (name === "ease-in") return "Nothing in Eluan eases in: a slow start reads as lag. Use var(--ease-out).";
  if (name === "ease-out") return "Use var(--ease-out).";
  if (name === "ease-in-out") return "Use var(--ease-in-out).";
  return `Eluan has no stepped curve. ${CURVE_ADVICE}`;
}

// Where a script's text is code, a string or a template literal, so the
// motion rules can tell a CSS declaration from a JS expression.
const CODE = 0;
const QUOTED = 1;
const TEMPLATE = 2;
const REGEX = 3;
// A `/` after one of these (or at the start) begins a regex literal, not a
// division. `<` and `}` are left out: in JSX they precede `/>` and `</tag>`.
const REGEX_AFTER = new Set(["", "(", ",", "=", ":", "[", "!", "&", "|", "?", "{", ";", "+", "-", "*", "%", "~", "^"]);
const REGEX_AFTER_WORD = /\b(?:return|typeof|case|do|else|in|of|void|yield|await|delete|new|throw)$/;

/**
 * A script's text with its comments blanked (newlines kept, so indexes and
 * line numbers still match the original) and, for each index, whether it is
 * code, a quoted string, a template literal's text or a regex literal.
 * Quoted strings and regex literals stop at a line end, so a stray quote in
 * JSX text can't swallow the rest of the file.
 */
function scanScript(text) {
  const out = text.split("");
  const ctx = new Uint8Array(text.length);
  // Each open template literal's `${` depth: a `}` at depth 0 returns to it.
  const templates = [];
  let braces = 0;
  let mode = CODE;
  let quote = "";
  let lastSignificant = "";
  const blank = (from, to) => {
    for (let k = from; k < to; k++) if (out[k] !== "\n") out[k] = " ";
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (mode === QUOTED || mode === REGEX) {
      ctx[i] = mode;
      if (ch === "\\") {
        ctx[i + 1] = mode;
        i++;
      } else if (ch === "\n") mode = CODE;
      else if (mode === QUOTED && ch === quote) mode = CODE;
      else if (mode === REGEX && ch === "[") {
        for (i++; i < text.length && text[i] !== "]" && text[i] !== "\n"; i++) {
          ctx[i] = REGEX;
          if (text[i] === "\\") ctx[++i] = REGEX;
        }
        ctx[i] = REGEX;
      } else if (mode === REGEX && ch === "/") mode = CODE;
      if (mode === CODE) lastSignificant = "a";
      continue;
    }
    if (mode === TEMPLATE) {
      ctx[i] = TEMPLATE;
      if (ch === "\\") {
        ctx[i + 1] = TEMPLATE;
        i++;
      } else if (ch === "`") {
        mode = CODE;
        lastSignificant = "a";
      } else if (ch === "$" && text[i + 1] === "{") {
        ctx[i + 1] = TEMPLATE;
        i++;
        templates.push(braces);
        braces = 0;
        mode = CODE;
        lastSignificant = "{";
      }
      continue;
    }
    // Code.
    if (ch === "/" && text[i + 1] === "/") {
      const end = text.indexOf("\n", i);
      const stop = end === -1 ? text.length : end;
      blank(i, stop);
      i = stop - 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      const stop = end === -1 ? text.length : end + 2;
      blank(i, stop);
      i = stop - 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      mode = QUOTED;
      quote = ch;
      ctx[i] = QUOTED;
      continue;
    }
    if (ch === "`") {
      mode = TEMPLATE;
      ctx[i] = TEMPLATE;
      continue;
    }
    if (ch === "/") {
      const before = text.slice(Math.max(0, i - 12), i).trimEnd();
      if (REGEX_AFTER.has(lastSignificant) || REGEX_AFTER_WORD.test(before)) {
        mode = REGEX;
        ctx[i] = REGEX;
        continue;
      }
    }
    if (ch === "{") braces++;
    else if (ch === "}") {
      if (braces === 0 && templates.length > 0) {
        braces = templates.pop();
        mode = TEMPLATE;
        ctx[i] = TEMPLATE;
        continue;
      }
      braces--;
    }
    if (!/\s/.test(ch)) lastSignificant = /[\w$]/.test(ch) ? "a" : ch;
  }
  return { code: out.join(""), ctx };
}

/** The end of the bracket that opens at `open` (one past it), counting only code. */
function closeBracket(code, ctx, open) {
  const pairs = { "{": "}", "(": ")", "[": "]", "<": ">" };
  const opener = code[open];
  const closer = pairs[opener];
  let depth = 0;
  for (let i = open; i < code.length; i++) {
    if (ctx && ctx[i] !== CODE) continue;
    if (code[i] === opener) depth++;
    else if (code[i] === closer && --depth === 0) return i + 1;
  }
  return code.length;
}

/**
 * The spans of a script's `interface` bodies and `type` aliases: a key
 * there (`transition: "all" | "colors"`) is a type, not a style.
 */
function typeRanges(code, ctx) {
  const ranges = [];
  const re = /\b(interface|type)\s+[A-Za-z_$][\w$]*\s*/g;
  for (const match of code.matchAll(re)) {
    if (ctx[match.index] !== CODE) continue;
    if (match.index > 0 && /[\w$.]/.test(code[match.index - 1])) continue;
    let i = match.index + match[0].length;
    if (code[i] === "<") i = closeBracket(code, ctx, i);
    if (match[1] === "interface") {
      const open = code.indexOf("{", i);
      if (open === -1) continue;
      ranges.push([match.index, closeBracket(code, ctx, open)]);
      continue;
    }
    while (/\s/.test(code[i] ?? "")) i++;
    if (code[i] !== "=" || code[i + 1] === "=") continue;
    let depth = 0;
    let j = i + 1;
    for (; j < code.length; j++) {
      if (ctx[j] !== CODE) continue;
      const c = code[j];
      if (c === "{" || c === "(" || c === "[") depth++;
      else if (c === "}" || c === ")" || c === "]") {
        if (--depth < 0) break;
      } else if (depth === 0 && c === ";") break;
      else if (depth === 0 && c === "\n") {
        const before = code.slice(i + 1, j).trimEnd();
        const after = code.slice(j).trimStart();
        // The alias goes on when its line ends mid-type (`=`, `|`, `=>`, an
        // open `<` …) or the next line continues it (`| B`, `> `).
        if (before === "" || /(?:=>|[=|&,(<{?:])$/.test(before) || /^(?:[|&?:]|>(?!=))/.test(after)) continue;
        break;
      }
    }
    ranges.push([match.index, j]);
  }
  return ranges;
}

/**
 * The spans of `@media (prefers-reduced-motion: reduce)` blocks, in a
 * stylesheet or in CSS or StyleX keys inside a script. Durations there are
 * the reduced-motion reset, not motion.
 */
function reducedMotionRanges(code) {
  const ranges = [];
  const re = /@media\b([^{};\n]*)\{/g;
  for (const match of code.matchAll(re)) {
    if (!/prefers-reduced-motion\s*:\s*reduce/.test(match[1]) || /\bnot\b/.test(match[1])) continue;
    const open = match.index + match[0].length - 1;
    ranges.push([match.index, closeBracket(code, null, open)]);
  }
  return ranges;
}

const inRanges = (ranges, index) => ranges.some(([from, to]) => index >= from && index < to);

/** `text` with every `var( … )` (nested parentheses and all) replaced by a space. */
function stripVars(text) {
  let out = "";
  let i = 0;
  for (const match of text.matchAll(/\bvar\(/g)) {
    if (match.index < i) continue;
    out += text.slice(i, match.index) + " ";
    let depth = 0;
    let j = match.index + 3;
    for (; j < text.length; j++) {
      if (text[j] === "(") depth++;
      else if (text[j] === ")" && --depth === 0) break;
    }
    i = j + 1;
  }
  return out + text.slice(i);
}

/** The value after a property's colon: its string literals, or the plain text up to the end of the declaration. */
function motionValues(text, from, css, context) {
  let i = from;
  while (i < text.length && (text[i] === " " || text[i] === "\t")) i++;
  const readString = (at) => {
    const quote = text[at];
    let j = at + 1;
    for (; j < text.length && text[j] !== quote; j++) if (text[j] === "\\") j++;
    return { index: at, value: text.slice(at + 1, j), end: j + 1 };
  };
  const ch = text[i];
  if (!css && (ch === '"' || ch === "'" || ch === "`")) {
    const string = readString(i);
    // `"all" | "colors"`: a union type, not a value.
    if (/^\s*\|/.test(text.slice(string.end, string.end + 40))) return [];
    return [string];
  }
  if (!css && ch === "{") {
    // A StyleX condition object: { default: "150ms", ":hover": "200ms" }
    const found = [];
    let depth = 0;
    for (let j = i; j < text.length; j++) {
      if (text[j] === "{") depth++;
      else if (text[j] === "}" && --depth === 0) break;
      else if (text[j] === '"' || text[j] === "'" || text[j] === "`") {
        const string = readString(j);
        found.push(string);
        j = string.end - 1;
      }
    }
    return found;
  }
  // A JS expression (`transition: isOpen`), or JSX text that reads like CSS:
  // only a stylesheet, or CSS text inside a string, has bare values.
  if (!css && context === CODE) return [];
  // CSS, or CSS text inside a template literal: up to the end of the declaration.
  const end = text.slice(i).search(css ? /[;{}]/ : /[;{}\n`"']/);
  return [{ index: i, value: text.slice(i, end === -1 ? text.length : i + end) }];
}

/**
 * Literal durations and curves on transition and animation properties, and
 * `transition: all`. Token values (`var(--duration-*)` …), `0s`, `ease` and
 * `linear` pass.
 */
function motionFindings(text, file, css, add, ctx = null) {
  if (TOKEN_FILE.test(file)) return;
  const reduced = reducedMotionRanges(text);
  const types = ctx ? typeRanges(text, ctx) : [];
  for (const match of text.matchAll(MOTION_PROP)) {
    if (inRanges(reduced, match.index) || inRanges(types, match.index)) continue;
    const colon = match.index + match[0].length - 1;
    const context = ctx ? ctx[colon] : CODE;
    // A key inside a regex literal is no declaration.
    if (context === REGEX) continue;
    const base = match[1];
    const suffix = (match[2] ?? "").replace(/^-/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase()).toLowerCase();
    const prop = `${base}${match[2] ?? ""}`;
    for (const { index, value } of motionValues(text, match.index + match[0].length, css, context)) {
      // An ignore on the property's own line covers a value that wraps.
      const flag = (rule, message) => add(index, rule, message, match.index);
      const bare = stripVars(value.replace(/\$\{[^}]*\}/g, " "));
      const shown = value.replace(/\s+/g, " ").trim();
      if (base === "transition" && (suffix === "" || suffix === "property")) {
        if (bare.split(",").some((part) => part.trim().split(/\s+/)[0] === "all")) {
          flag("no-transition-all", `${prop}: ${shown} animates every property, layout included. Name what moves: opacity, scale or translate, and the colours.`);
        }
      }
      if (suffix === "property") continue;
      for (const duration of bare.matchAll(DURATION)) {
        const ms = parseFloat(duration[1]) * (duration[2] === "s" ? 1000 : 1);
        // 0, and the 0.01ms of a reduced-motion reset, is no animation.
        if (ms <= 1) continue;
        flag("raw-motion", `${prop}: ${shown} has a literal duration (${duration[0]}). ${durationAdvice(ms, base, suffix)}`);
        break;
      }
      const fn = bare.match(CURVE_FN);
      const keyword = bare.match(CURVE_KEYWORD);
      if (fn) flag("raw-motion", `${prop}: ${shown} has a literal curve (${fn[1]}()). ${curveAdvice(fn[1], fn[2])}`);
      else if (keyword) flag("raw-motion", `${prop}: ${shown} has a literal curve (${keyword[1]}). ${curveAdvice(keyword[1], "")}`);
    }
  }
}

function checkScript(text, options, add, file) {
  const eluan = importsFrom(text, "@eluan/core");
  const lucide = importsFrom(text, "lucide-react");

  for (const match of text.matchAll(/from\s+["'](@radix-ui\/[^"']+)["']/g)) {
    add(match.index, "radix-import", `Import from @eluan/core, not ${match[1]}. Eluan wraps or re-exports the Radix parts it uses.`);
  }

  for (const tag of openingTags(text)) {
    const root = tag.name.split(".")[0];
    if (eluan.has(root)) {
      for (const prop of ["className", "style"]) {
        if (new RegExp(`\\b${prop}=`).test(tag.attrs)) {
          add(tag.index, "no-classname", `<${tag.name}> takes no ${prop}. Lay out with Stack, Row, Grid and Box, or put it on a wrapper element you own.`);
        }
      }
      if (options.app && eluan.get(root) === "Typography") {
        const variant = tag.attrs.match(/\bvariant="([a-z]+)"/)?.[1];
        const sized = /\bsize=/.test(tag.attrs);
        if (variant && CONTENT_ONLY_VARIANTS.has(variant)) {
          add(tag.index, "app-type-ramp", `variant="${variant}" is a content-page style. On an app screen use the app ramp in patterns/page-layout.md.`);
        } else if (variant && SIZED_VARIANTS.has(variant) && !sized) {
          add(tag.index, "app-type-ramp", `variant="${variant}" needs a size on an app screen (title xl, heading lg, subheading base). See patterns/page-layout.md.`);
        }
      }
    }
    if (lucide.has(root) && /\bsize=/.test(tag.attrs)) {
      add(tag.index, "icon-size", `Size <${tag.name}> with <Icon size="…"> or a component's icon slot, not Lucide's size prop.`);
    }
  }

  for (const { index, body } of styleObjects(text)) {
    for (const match of body.matchAll(STYLE_NUMBER)) {
      if (Number(match[2]) === 0) continue;
      add(index + match.index, "raw-length", `${match[1]}: ${match[2]} is a raw pixel value. Use a --spacing-* or --size-* token, or a layout primitive's gap or pad.`);
    }
  }

  for (const match of text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    const value = match[2];
    if (!value || value.includes("${")) continue;
    if (HEX_ONLY.test(value) || COLOUR_FN.test(value)) {
      add(match.index, "raw-colour", `"${value}" is a raw colour. Use a semantic colour token.`);
      continue;
    }
    if (/\b(?:min|max)-(?:width|height)\s*:/.test(value)) continue; // a media query
    for (const length of value.matchAll(LENGTH)) {
      if (/^-?0(?:\.0+)?(?:px|rem|em)$/.test(length[0])) continue;
      if (length[0] === "1px") continue; // a hairline border has no token
      add(match.index, "raw-length", `"${value}" has a raw length (${length[0]}). Use a --spacing-*, --size-* or --font-size-* token.`);
      break;
    }
  }

  tokenFindings(text, add);
  // Comments are blanked for the motion rules (an ignore is still read from
  // the original lines), and each index knows whether it is code or a string.
  const { code, ctx } = scanScript(text);
  motionFindings(code, file, false, add, ctx);
}

/** Splits a selector list on its top-level commas. */
function selectorList(selector) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let from = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && depth === 0) {
      parts.push(selector.slice(from, i).trim());
      from = i + 1;
    }
  }
  parts.push(selector.slice(from).trim());
  return parts.filter(Boolean);
}

/**
 * Whether the innermost style rule in `stack` (skipping at-rules such as
 * @media and @layer) is a custom theme block: every selector in its list
 * names `[data-theme-custom`. A nested rule that only compounds onto its
 * parent (`&[data-mode="dark"]`) is one when its parent is.
 */
function inThemeBlock(stack, end = stack.length) {
  for (let i = end - 1; i >= 0; i--) {
    if (stack[i].startsWith("@")) continue;
    const list = selectorList(stack[i]);
    if (list.length === 0) return false;
    if (list.every((selector) => selector.includes("[data-theme-custom"))) return true;
    if (list.every((selector) => /^&(?![\s>+~]|$)/.test(selector))) return inThemeBlock(stack, i);
    return false;
  }
  return false;
}

/** For each line of a stylesheet, whether it starts inside a custom theme block. */
function themeBlockLines(clean) {
  const lines = [false];
  const stack = [];
  let prelude = 0;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (c === '"' || c === "'") {
      for (i++; i < clean.length && clean[i] !== c && clean[i] !== "\n"; i++) if (clean[i] === "\\") i++;
      if (clean[i] === "\n") i--;
    } else if (c === "{") {
      stack.push(clean.slice(prelude, i).trim());
      prelude = i + 1;
    } else if (c === "}") {
      stack.pop();
      prelude = i + 1;
    } else if (c === ";") {
      prelude = i + 1;
    } else if (c === "\n") {
      lines.push(inThemeBlock(stack));
    }
  }
  return lines;
}

function checkStyles(text, add, file) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
  // A generated theme pasted in as CSS sets custom properties to raw colours
  // under [data-theme-custom="…"]. That block is the theme, so those are fine.
  const themeBlock = themeBlockLines(clean);
  let offset = 0;
  for (const [index, line] of clean.split("\n").entries()) {
    const start = offset;
    offset += line.length + 1;
    if (/^\s*@(?:media|container|import|supports|layer)\b/.test(line)) continue;
    const declaration = line.match(/^\s*([a-zA-Z-]+)\s*:\s*(.+?);?\s*$/);
    if (!declaration) continue;
    const [, prop, value] = declaration;
    if (prop === "box-shadow" && !/^(?:none|inherit|unset|initial)\b/.test(value)) {
      add(start, "no-shadow", `${prop} is a shadow of your own. Use a component's own props (Card elevation), not your own shadows.`);
      continue;
    }
    // Motion is checked over the whole sheet below, so a one-line rule is covered too.
    if (/^(?:transition|animation)(?:-|$)/.test(prop)) continue;
    if (prop.startsWith("--") && !/var\(/.test(value) && COLOUR.test(value)) {
      if (themeBlock[index]) continue;
      add(start, "raw-colour", `${prop} is set to a raw colour. Point it at a semantic token, or change the theme.`);
      continue;
    }
    if (!prop.startsWith("--") && COLOUR.test(value)) {
      add(start, "raw-colour", `${prop}: ${value} has a raw colour. Use a semantic colour token.`);
    }
    const hairline = /^(?:border|outline)/.test(prop);
    for (const length of value.matchAll(LENGTH)) {
      if (/^-?0(?:\.0+)?(?:px|rem|em)$/.test(length[0])) continue;
      if (hairline && length[0] === "1px") continue;
      add(start, "raw-length", `${prop}: ${value} has a raw length (${length[0]}). Use a --spacing-*, --size-*, --curves-* or --font-size-* token.`);
      break;
    }
  }
  tokenFindings(clean, add);
  motionFindings(clean, file, true, add);
}

/** Checks one file's text. Returns `{ file, line, rule, message }` findings. */
export function checkSource(file, text, options = {}) {
  const findings = [];
  const lines = text.split("\n");
  const seen = new Set();
  const ignoredAt = (line) => [lines[line - 1], lines[line - 2]].some((l) => l && /eluan-ignore:\s*\S/.test(l));
  // `anchor`: where the finding's property starts, when that is an earlier line.
  const add = (index, rule, message, anchor = index) => {
    const line = lineOf(text, index);
    const ignored = ignoredAt(line) || ignoredAt(lineOf(text, anchor));
    const key = `${line}:${rule}:${message}`;
    if (ignored || seen.has(key)) return;
    seen.add(key);
    findings.push({ file, line, rule, message });
  };
  const ext = extname(file);
  if (STYLE_EXT.has(ext)) checkStyles(text, add, file);
  else if (SOURCE_EXT.has(ext)) checkScript(text, options, add, file);
  return findings.sort((a, b) => a.line - b.line);
}

function walk(path, out) {
  if (!existsSync(path)) return;
  const stat = statSync(path);
  if (stat.isDirectory()) {
    for (const entry of readdirSync(path)) {
      if (SKIP_DIRS.has(entry) || entry.startsWith(".")) continue;
      walk(join(path, entry), out);
    }
  } else if ((SOURCE_EXT.has(extname(path)) || STYLE_EXT.has(extname(path))) && !path.endsWith(".d.ts")) {
    out.push(path);
  }
}

/** Checks every source file and stylesheet under the given paths. */
export function checkPaths(paths, options = {}) {
  const files = [];
  for (const path of paths) walk(path, files);
  const findings = [];
  for (const file of files) findings.push(...checkSource(file, readFileSync(file, "utf8"), options));
  return { files: files.length, findings };
}
