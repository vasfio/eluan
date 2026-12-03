# Eluan skill evals, 2026-12-02: t18 to t21, with skill only

The four tasks added to `agent-skills-kit/evals/tasks.md` on 2026-12-02, each run once by a separate subagent that had the installed skill and the one-line prompt. This is not the full A/B of `PLAN.md`: there is no docs-only side, and the scoring wasn't blind.

## Method

- **Setup:** each run started in a scratch project with the skill installed by `eluan skill install` (`--app` for t18 to t20, plain for t21), so it found the skill through `CLAUDE.md` as a real session would. t19 and t20 started from `fixtures/app/`. No run could see this repo, `node_modules` or the conversation that wrote the skill.
- **Checked afterwards, by the maintainer session:** strict type-check against the built `@eluan/core`, `eluan check`, and a render of every screen at 1440px, with one screen per task at 375px. Outputs are in `tNN-b/`, check output in `check/`, renders in `screenshots/`, and each run's reading list in `tNN-b.log.md`.
- **Scored:** only what those checks show. Reuse, Choice and Accessibility are not scored here; they need the blind scorers.

## Results

| Task | Compiles | `eluan check` | Navigation | Composition | Seeded drift fixed |
| --- | --- | --- | --- | --- | --- |
| t18 Scaffold an app | yes | 0 findings | 2 | 2 | n/a |
| t19 Add a screen | yes | 0 findings | 2 | 2 | 3 of 3 |
| t20 Add a chart | yes | 0 findings | 2 | 1 | 3 of 3 |
| t21 Landing page | yes | 1 finding | 1 | 1 | n/a |

Every run read `CLAUDE.md`, then the router, then the pattern for its kind of page before any component file. Every run said plainly that it had not rendered or run the check, as "Before you finish" asks.

### What went right

- **The page kind held.** t18, t19 and t20 set every heading with `size` on the app ramp; t21 used `display`, `lead` and unsized headings, with a Header and Footer and no NavigationDrawer.
- **Shared pieces.** t18 composed its page header, section, tile, numeric cell, empty state and region states once, in one module. t19 and t20 moved the fixture's tile into the shared module and fixed its page header there, instead of copying either.
- **The chart.** t20 sized it with AspectRatio, coloured it with `--dataviz-1-main`, gave the frame `role="img"` and a label, and put the same figures in a table.
- **States.** t18 built loading, error and empty states for each region without being asked.

### Where points were lost

- **t20 composition (1):** at 375px the 16/5 chart is about 85px tall. The run followed `dashboard.md` exactly; the guidance is what falls short.
- **t21 composition (1):** the sections sit 32px apart, which reads cramped for a landing page; the three feature headings wrap to different heights; the wordmark and the body's left edge are a few pixels apart.
- **t21 check (1 finding):** a raw `80rem` max width.
- **t21 navigation (1):** it read `DESIGN.md` and four foundations it made no choices in.

## Caveats

1. One run per task, one side, one scorer who also wrote the skill.
2. The runs had been told they couldn't render, so none could act on "Before you finish"; that step is untested.
3. t20 was told to draw with SVG, because the fixture has no charting library. The skill's chart guidance assumes one.
4. The skill's own examples cover a dashboard and a settings screen. t18 is close to them, so its score says less than t19's and t20's.

## Proposed fixes

Not applied. Each needs a decision first.

### F1. Content pages have no width and too little air (t21)

`page-layout.md` gives both kinds of page the same spacing (`pad="xl"`, `gap="3xl"`) and has no way to cap width, so the run wrote `80rem` to match what Header and Footer do inside.

- Decide a page width: a token, or a `maxWidth` prop on Box. Until then the lint flags every landing page.
- `page-layout.md`, Structure: give content pages their own spacing, `gap="4xl"` between sections and more above the hero.

### F2. A full-width chart is too short on phones (t20)

`dashboard.md` says 16/5 across the column, which is about 85px at 375px wide. AspectRatio takes one number, so the ratio can't change with the viewport.

- Decide between a chart-height token and a responsive `ratio` on AspectRatio. The REVIEW note in `dashboard.md` already marks this.

### F3. Header and page gutters differ (t21)

Header pads its sides with `--spacing-md`; the page pattern uses `--spacing-xl`. On a content page the wordmark and the body don't line up. This is in the component, not the skill.

### F4. Card footers don't line up in a row of cards (t21)

`card.md` says CardFooter isn't pinned. Three plan cards with descriptions of different lengths put their buttons at different heights. Either the pattern says how to equalise them, or Card pins its footer.

### F5. "One primary button" on a landing page (t21)

Header, hero and the recommended plan each got a primary button. `button.md` says one per view; `page-layout.md` says one per section at most. Say which holds on a content page.

### F6. Sidebar or Header for three screens (t18)

`app-shell.md` recommends a Header for two to four destinations; the prompt asked for a sidebar and the run followed the prompt. Add: an explicit request for one or the other wins.
