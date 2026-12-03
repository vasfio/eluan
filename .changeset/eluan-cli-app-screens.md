---
"@eluan/core": minor
---

`@eluan/core` ships an `eluan` command and a wider agent skill.

- `npx @eluan/core skill install` copies the agent skill into `.claude/skills/eluan`
  and adds a block to `CLAUDE.md` (and `AGENTS.md` when present) that tells
  agents to read it. `npx @eluan/core skill status` reports a missing or stale copy.
  Before, the skill only sat in `node_modules`, where no agent looked.
- `npx @eluan/core check [--app] [paths]` checks app source against the skill's
  mechanical rules: raw colours and lengths, `className` or `style` on Eluan
  components, arithmetic on scale tokens, primitive tokens, Radix imports,
  hand-sized Lucide icons and, with `--app`, the app-screen type ramp.
- The skill now separates app screens from content pages, with a type ramp for
  each, and adds `patterns/app-shell.md` and `patterns/dashboard.md`: the
  shell, page header, sections, region states, stat tiles, numeric columns and
  charts, composed from existing components.
