// `eluan skill`: puts the agent skill that ships in @eluan/core where coding
// agents look for it, and tells them to read it.
//
// install  copies skills/eluan into <project>/.claude/skills/eluan and writes a
//          marked block into CLAUDE.md (and AGENTS.md when the project has one).
// status   says whether the installed copy matches the installed package.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SHIP = ["SKILL.md", "DESIGN.md", "foundations", "components", "patterns", "styles"];
const STAMP = ".installed.json";
const START = "<!-- eluan:start -->";
const END = "<!-- eluan:end -->";

export const SKILL_DIR = join(".claude", "skills", "eluan");

/** The packed skill inside the published package, or the source in this repo. */
function skillSource() {
  for (const candidate of [join(PACKAGE, "skills/eluan"), join(PACKAGE, "../../skills/eluan")]) {
    if (existsSync(join(candidate, "SKILL.md"))) return candidate;
  }
  throw new Error("This copy of @eluan/core carries no agent skill (skills/eluan is missing).");
}

const packageVersion = () => JSON.parse(readFileSync(join(PACKAGE, "package.json"), "utf8")).version;

/** Path → text of every file that ships, with maintainers' REVIEW notes removed. */
function readSkill(root) {
  const files = new Map();
  const visit = (rel) => {
    const path = join(root, rel);
    if (!existsSync(path)) return;
    if (statSync(path).isDirectory()) {
      for (const entry of readdirSync(path).sort()) if (!entry.startsWith(".")) visit(join(rel, entry));
      return;
    }
    let text = readFileSync(path, "utf8");
    if (rel.endsWith(".md")) {
      text = text.replace(/[ \t]*<!-- REVIEW[\s\S]*?-->/g, "").replace(/\n{3,}/g, "\n\n");
    }
    files.set(rel.split("\\").join("/"), text);
  };
  for (const entry of SHIP) visit(entry);
  return files;
}

function digest(files) {
  const hash = createHash("sha256");
  for (const [rel, text] of [...files].sort(([a], [b]) => (a < b ? -1 : 1))) hash.update(`${rel}\n${text}\n`);
  return hash.digest("hex").slice(0, 16);
}

function pointer(app) {
  const check = app ? "npx @eluan/core check --app" : "npx @eluan/core check";
  return `${START}
## Eluan

This project's interface is built with the Eluan design system. Before you write, change or review any interface code, read \`.claude/skills/eluan/SKILL.md\` and follow it. That holds when you add to screens that already exist: read the skill first, then reuse the app's shared pieces rather than copying a screen.

When the interface work is done, run \`${check}\` and fix what it reports, then render the screen and go through "Before you finish" in the skill.

\`npx @eluan/core skill install\` writes this block and \`.claude/skills/eluan\`. Run it again after upgrading \`@eluan/core\`; don't edit either by hand.
${END}`;
}

function writePointer(path, block) {
  const current = existsSync(path) ? readFileSync(path, "utf8") : "";
  const start = current.indexOf(START);
  const end = current.indexOf(END);
  let next;
  if (start !== -1 && end > start) next = current.slice(0, start) + block + current.slice(end + END.length);
  else next = current.trim() ? `${current.replace(/\s+$/, "")}\n\n${block}\n` : `${block}\n`;
  if (next === current) return false;
  writeFileSync(path, next);
  return true;
}

/** Installs the skill into a project. Returns what it wrote. */
export function installSkill(project, { app = false } = {}) {
  const files = readSkill(skillSource());
  const dest = join(project, SKILL_DIR);
  rmSync(dest, { recursive: true, force: true });
  for (const [rel, text] of files) {
    const to = join(dest, rel);
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, text);
  }
  const stamp = { package: "@eluan/core", version: packageVersion(), digest: digest(files), app };
  writeFileSync(join(dest, STAMP), `${JSON.stringify(stamp, null, 2)}\n`);

  const block = pointer(app);
  const pointers = [];
  const claude = join(project, "CLAUDE.md");
  const agents = join(project, "AGENTS.md");
  // CLAUDE.md always; AGENTS.md only where the project already keeps one.
  if (writePointer(claude, block)) pointers.push(relative(project, claude));
  if (existsSync(agents) && writePointer(agents, block)) pointers.push(relative(project, agents));
  return { dest: SKILL_DIR, files: files.size, version: stamp.version, pointers };
}

/** `current`, `stale` (differs from the installed package) or `missing`. */
export function skillStatus(project) {
  const dest = join(project, SKILL_DIR);
  if (!existsSync(join(dest, "SKILL.md"))) return { state: "missing" };
  const installed = digest(readSkill(dest));
  const shipped = digest(readSkill(skillSource()));
  let stamp = {};
  try {
    stamp = JSON.parse(readFileSync(join(dest, STAMP), "utf8"));
  } catch {
    // No stamp: copied by hand, or by an older release.
  }
  return {
    state: installed === shipped ? "current" : "stale",
    installedVersion: stamp.version ?? null,
    packageVersion: packageVersion(),
    app: stamp.app === true,
  };
}
