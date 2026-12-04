// `eluan check`: the mechanical rules from the agent skill, run on an app's
// source. It reads .tsx/.jsx/.ts files and stylesheets and reports the things
// a rule states outright and a pattern match can prove: raw values, className
// on Eluan components, arithmetic on tokens, primitive tokens, Radix imports,
// hand-sized icons and, with `app: true`, content-page type on app screens.
//
// It can't judge whether a screen looks right. The skill's "Before you finish"
// list covers that.
//
// A finding is skipped when its line, or the line above, carries a comment
// with `eluan-ignore:` and a reason.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const SOURCE_EXT = new Set([".tsx", ".jsx", ".ts", ".js", ".mjs"]);
const STYLE_EXT = new Set([".css"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", ".next", ".wrangler", "coverage", ".git"]);

const COLOUR = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
const HEX_ONLY = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const COLOUR_FN = /\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
const LENGTH = /(?<![\w.-])-?(?:\d+\.?\d*|\.\d+)(px|rem|em)\b/g;
const PRIMITIVE = /var\(\s*(--(?:color-|spacing-space-|backgrounds-|foregrounds-)[a-z0-9-]*)/g;
const SCALE_TOKEN = /var\(\s*--(?:spacing|size|font-size|line-height|curves)-/;
const STYLE_NUMBER =
  /\b(margin\w*|padding\w*|gap|rowGap|columnGap|(?:min|max)?[wW]idth|(?:min|max)?[hH]eight|top|right|bottom|left|inset\w*|fontSize|borderRadius)\s*:\s*(-?\d+(?:\.\d+)?)\b/g;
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

function checkScript(text, options, add) {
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

function checkStyles(text, add) {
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
    if (/^(?:box-shadow|transition|animation)(?:-|$)/.test(prop) && !/^(?:none|inherit|unset|initial)\b/.test(value)) {
      add(start, "no-shadow-motion", `${prop} has no Eluan token yet. Use a component's own props (Card elevation), not your own shadows or motion.`);
      continue;
    }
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
}

/** Checks one file's text. Returns `{ file, line, rule, message }` findings. */
export function checkSource(file, text, options = {}) {
  const findings = [];
  const lines = text.split("\n");
  const seen = new Set();
  const add = (index, rule, message) => {
    const line = lineOf(text, index);
    const ignored = [lines[line - 1], lines[line - 2]].some((l) => l && /eluan-ignore:\s*\S/.test(l));
    const key = `${line}:${rule}:${message}`;
    if (ignored || seen.has(key)) return;
    seen.add(key);
    findings.push({ file, line, rule, message });
  };
  const ext = extname(file);
  if (STYLE_EXT.has(ext)) checkStyles(text, add);
  else if (SOURCE_EXT.has(ext)) checkScript(text, options, add);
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
