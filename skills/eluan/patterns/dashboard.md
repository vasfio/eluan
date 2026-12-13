---
name: dashboard
---

# Dashboard

## When this applies

A screen that reports on data: headline figures, trends over time, and the rows behind them. Analytics, reporting, monitoring and admin overviews. The router sends "Build a dashboard or data screen" here.

A dashboard is an app screen inside an app shell. Read [app-shell.md](./app-shell.md) for the shell, the page header, sections and region states, and take all text from the app-screen ramp in [page-layout.md](./page-layout.md).

Eluan has no stat tile and no chart. Compose them as below, once, in your app's shared module, and mark each `// eluan: composed, no component for {intent}`.

## Choosing components

| Situation | Use | Not |
| --- | --- | --- |
| Three or four headline figures | stat tiles: [Card](../components/card.md) in a [Grid](../components/grid.md) | a Table with one row, or figures set in `display` type |
| A value over time | a chart in a frame you own (see Charts) | a Table of dates the user has to read as a trend |
| Rows the user compares or looks up | [Table](../components/table.md), numeric columns with `align="right"` | a grid of Cards |
| A filter that scopes the whole screen, two to five options (site, period) | [SegmentedControl](../components/segmented-control.md) `size="sm"` with a visible label | Tabs: there are no panels; a Select for three options |
| A scope with more options, or a date range | [Select](../components/select.md), [DatePicker](../components/date-picker.md)'s DateRangePicker | a row of Buttons with a selected style |
| A filter on one table only | the same controls, in a Row directly above that table | putting it in the screen's scope bar |
| The state of a row or a source | [Badge](../components/badge.md), one variant per state everywhere | coloured text, or a different Badge variant per screen |
| A share of a known total | [Progress](../components/progress.md) | a hand-drawn bar |
| When something last changed | a `time` element with relative text ("3 hours ago") and the full date in `title` | a raw timestamp |
| A source behind the data is failing or stale | [Banner](../components/banner.md) `variant="caution"` under the page header | a Toast, or silently old numbers |

## Structure

Top to bottom, most summarised first:

1. **Page header**, from the shell's shared piece.
2. **Scope bar**: the controls that change what every section shows. `<Row wrap gap="xl">` of labelled controls, each a `<Row gap="sm">` holding a `Typography variant="label" size="sm"` and the control it names through `aria-labelledby`.
3. **Figures**: `<Grid cols={{ base: 2, l: 4 }} gap="lg">` of stat tiles. One line above the grid may say what period or sample the figures cover.
4. **Trend**: one chart per section, under a section heading that names the measure.
5. **Detail**: the tables behind the figures, each in its own section.

**Stat tile.** A Card on its default elevation with only a CardHeader, holding in order: CardDescription for the label, CardTitle for the figure, and an optional `Typography variant="caption" tone="muted"` for the comparison or the sample ("12% up on last month", "5 of 8 pages"). Format the figure before you render it: thousands separators, a unit, at most four significant digits ("48,210", "3.2%", "1.4M").

**Numeric columns.** Pass `align="right"` to the column's TableHead and to every TableCell in it. Table sets its text in tabular figures, so the digits line up without anything more. Put the row's name in the first column with `weight="medium"`.

**Charts.** Use the charting library your app already has; Eluan styles none of it, so pass it tokens:

| Part | Token |
| --- | --- |
| Series colour, in order | `--dataviz-1-main` to `--dataviz-8-main` |
| Area fill under a line | the series' `-tint`, or its `-main` at low opacity |
| Grid lines and axis lines | `--container-border` |
| Axis and legend text | `--container-fg-alt`, at `--font-size-xs` |
| Tooltip surface | `--container-bg` with a `--container-border` border and `--curves-md` corners |
| Text in the tooltip | Typography, never the series colour |

Hold the chart in an [AspectRatio](../components/aspect-ratio.md) (`ratio={16 / 5}` across the full column, `16 / 9` in half of it) so its height needs no raw value. <!-- REVIEW: drafted. No chart component or chart-height token exists; AspectRatio is the only token-free way to size one. A full-width chart at 16/5 gets short on phones. --> Give the frame `role="img"` and an `aria-label` that says what it shows, and keep the same numbers reachable in a table on the screen. Turn the library's animation off: a chart that redraws whenever its data changes is seen all day, and frequent things don't move (see [motion](../foundations/motion.md)).

**States.** Each section loads on its own and shows one of four states, as in [app-shell.md](./app-shell.md). When the whole screen has no data yet (nothing synced, nothing connected), replace the figures and everything under them with one [empty state](./empty-states.md) that says how to get data; keep the page header and the scope bar.

## Rules

1. Order the screen from summary to detail: figures, then trends, then tables.
2. Show at most four stat tiles in a row, all the same kind. More than eight figures belong in a Table.
3. Use CardTitle for the figure in a stat tile and nowhere else on the screen. Name other cards with `Typography variant="subheading" as="h3" size="base"`.
4. Right-align numeric columns with `align="right"`, on the heading and the cells alike.
5. Colour chart series only with `--dataviz-*`, in order from 1. Never colour a series with a status or action token, and never use `--dataviz-*` for status.
6. Say what every figure covers: the period, the unit and, when it isn't everything, the sample.
7. Label every scope control visibly, and put screen-wide scope in one bar under the page header.
8. Use the same Badge variant for the same state on every screen. Keep the mapping in one place in your shared module.
9. Don't multiply size or spacing tokens with `calc()` to size a chart or a column. Use AspectRatio, Grid `cols` or a `--size-*` step.
10. Never show a figure without saying when its data was last refreshed, on the screen or in the section.

## Example

```tsx
// eluan: composed, no component for stat tile or chart frame
import {
  AspectRatio,
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Grid,
  Row,
  SegmentedControl,
  SegmentedControlItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Typography,
} from "@eluan/core";
import { useState, type ReactNode } from "react";

// In an app, PageHeader and Section come from the shared module (app-shell.md).
function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <Stack as="header" gap="xs">
      <Typography variant="title" as="h1" size="xl">{title}</Typography>
      <Typography size="sm" tone="muted">{description}</Typography>
    </Stack>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <Stack as="section" gap="md" aria-labelledby={id}>
      <Typography variant="heading" as="h2" size="lg" id={id}>{title}</Typography>
      {children}
    </Stack>
  );
}

function StatTile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle>{value}</CardTitle>
        {note && <Typography variant="caption" tone="muted">{note}</Typography>}
      </CardHeader>
    </Card>
  );
}

function ChartFrame({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <AspectRatio ratio={16 / 5} role="img" aria-label={label}>
      {children}
    </AspectRatio>
  );
}

const periods = [
  { value: "7", label: "7 days" },
  { value: "28", label: "28 days" },
  { value: "90", label: "90 days" },
];

const pages = [
  { path: "/pricing", visits: "4,120", signups: "212", rate: "5.1%", state: "healthy" },
  { path: "/docs/setup", visits: "2,884", signups: "61", rate: "2.1%", state: "healthy" },
  { path: "/blog/friday-billing", visits: "1,306", signups: "9", rate: "0.7%", state: "falling" },
] as const;

const stateBadge = {
  healthy: { variant: "positive", label: "Healthy" },
  falling: { variant: "caution", label: "Falling" },
} as const;

export function TrafficScreen() {
  const [period, setPeriod] = useState("28");

  return (
    <>
      <PageHeader title="Traffic" description="Visits and signups across the site." />

      <Row wrap gap="xl">
        <Row gap="sm">
          <Typography variant="label" size="sm" id="period-label">Period</Typography>
          <SegmentedControl size="sm" value={period} onValueChange={setPeriod} aria-labelledby="period-label">
            {periods.map((option) => (
              <SegmentedControlItem key={option.value} value={option.value}>
                {option.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </Row>
      </Row>

      <Stack gap="md">
        <Typography size="sm" tone="muted">
          The last {period} days, refreshed <time dateTime="2026-03-02T09:00">3 hours ago</time>.
        </Typography>
        <Grid cols={{ base: 2, l: 4 }} gap="lg">
          <StatTile label="Visits" value="18,240" note="12% up on the period before" />
          <StatTile label="Signups" value="412" note="4% down on the period before" />
          <StatTile label="Signup rate" value="2.3%" />
          <StatTile label="Pages visited" value="96" note="Of 140 published" />
        </Grid>
      </Stack>

      <Section id="visits-heading" title="Visits per day">
        <ChartFrame label="Visits per day over the period">{/* your charting library renders here */}</ChartFrame>
      </Section>

      <Section id="pages-heading" title="Top pages">
        <Table aria-label="Top pages">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Page</TableHead>
              <TableHead scope="col">State</TableHead>
              <TableHead scope="col" align="right">Visits</TableHead>
              <TableHead scope="col" align="right">Signups</TableHead>
              <TableHead scope="col" align="right">Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pages.map((page) => (
              <TableRow key={page.path}>
                <TableCell weight="medium">{page.path}</TableCell>
                <TableCell>
                  <Badge variant={stateBadge[page.state].variant}>{stateBadge[page.state].label}</Badge>
                </TableCell>
                <TableCell align="right">{page.visits}</TableCell>
                <TableCell align="right">{page.signups}</TableCell>
                <TableCell align="right">{page.rate}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}
```

`TrafficScreen` returns a fragment because it renders inside the shell's `<Stack as="main" pad="xl" gap="3xl">`, which spaces its parts.

## Dos and don'ts

**Do:** keep a stat tile to a label, a figure and one short note.

**Don't:** put a chart, a button and a menu in every tile; a tile that needs them is a section.

**Do:** colour a single series with `--dataviz-1-main`.

**Don't:** colour it with `--action-primary-bg` so it "matches the brand". Series colours and action colours are checked for different jobs.

**Do:** right-align numbers with `align="right"`, in the heading and the cells alike.

**Don't:** leave numbers left-aligned, or wrap them in an element of your own to push them right.

**Do:** size a chart with AspectRatio.

**Don't:** write `height: calc(var(--size-4xl) * 2.5)` or a pixel height on the chart's wrapper.

## Common agent mistakes

- Setting the page title, lead and section headings at content-page sizes above tiles and tables set at control size.
- Colouring a chart with the primary action colour or a status colour instead of `--dataviz-*`.
- Sizing a chart with `calc()` on a size token.
- Left-aligned numeric columns, or a wrapper with a CSS class where `align="right"` does the job.
- `elevation="none"` or `elevation="sm"` on every stat tile. Leave tiles on the default flat card.
- Figures with no period, unit or refresh time.
- A different tile or empty state declared in each screen file.
