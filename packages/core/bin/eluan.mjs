#!/usr/bin/env node
// The `eluan` command, for apps that depend on @eluan/core. Run it through the
// package name, `npx @eluan/core …`, so npx can only ever resolve this package.
//
//   npx @eluan/core skill install [--app]   put the agent skill in .claude/skills/eluan
//   npx @eluan/core skill status            is the installed skill current?
//   npx @eluan/core check [--app] [paths]   check source against the skill's mechanical rules

import { existsSync } from "node:fs";
import { relative } from "node:path";
import { checkPaths } from "./lib/check.mjs";
import { installSkill, skillStatus, SKILL_DIR } from "./lib/skill.mjs";

const HELP = `Usage:
  npx @eluan/core skill install [--app]
                                 Copy the agent skill into ${SKILL_DIR} and point CLAUDE.md at it.
                                 Pass --app for an app of app screens (dashboards, tables, settings).
  npx @eluan/core skill status   Report whether the installed skill matches the installed @eluan/core.
  npx @eluan/core check [--app] [paths]
                                 Check .tsx, .ts and .css files (default: src) against the skill's
                                 mechanical rules. --app also checks the app-screen type ramp; it is
                                 on by default once the skill was installed with --app.
`;

const args = process.argv.slice(2);
const flags = new Set(args.filter((arg) => arg.startsWith("--")));
const positional = args.filter((arg) => !arg.startsWith("--"));
const project = process.cwd();

function fail(message) {
  console.error(message);
  process.exit(1);
}

try {
  if (positional[0] === "skill" && positional[1] === "install") {
    const result = installSkill(project, { app: flags.has("--app") });
    console.log(`Installed the Eluan skill from @eluan/core ${result.version}: ${result.files} files in ${result.dest}`);
    for (const file of result.pointers) console.log(`Updated ${file}`);
    console.log("Commit both, so every agent session in this project starts with them.");
  } else if (positional[0] === "skill" && positional[1] === "status") {
    const status = skillStatus(project);
    if (status.state === "missing") fail(`No Eluan skill in ${SKILL_DIR}. Run: npx @eluan/core skill install`);
    if (status.state === "stale") {
      fail(
        `The Eluan skill in ${SKILL_DIR} (from ${status.installedVersion ?? "an unknown version"}) doesn't match @eluan/core ${status.packageVersion}. Run: npx @eluan/core skill install${status.app ? " --app" : ""}`,
      );
    }
    console.log(`The Eluan skill in ${SKILL_DIR} matches @eluan/core ${status.packageVersion}.`);
  } else if (positional[0] === "check") {
    const paths = positional.slice(1);
    if (paths.length === 0) paths.push("src");
    for (const path of paths) if (!existsSync(path)) fail(`Nothing at ${path}`);
    let app = flags.has("--app");
    if (!app) {
      try {
        app = skillStatus(project).app === true;
      } catch {
        // No skill to read the setting from; check without the app rules.
      }
    }
    const { files, findings } = checkPaths(paths, { app });
    for (const finding of findings) {
      console.log(`${relative(project, finding.file) || finding.file}:${finding.line}  ${finding.rule}  ${finding.message}`);
    }
    const summary = `${files} file(s) checked, ${findings.length} finding(s)`;
    if (findings.length) fail(`\n${summary}`);
    console.log(summary);
  } else {
    console.log(HELP);
    if (positional.length && positional[0] !== "help") process.exit(1);
  }
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
