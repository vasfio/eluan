// Pieces every screen shares.
// eluan: composed, no component for page header, section, stat tile, numeric cell, chart frame or bar chart
import { AspectRatio, Card, CardDescription, CardHeader, CardTitle, Grid, Row, Stack, Typography } from "@eluan/core";
import type { CSSProperties, ReactNode } from "react";

export function PageHeader({ title, lead, action }: { title: string; lead: string; action?: ReactNode }) {
  return (
    <Row as="header" justify="between" align="start" wrap gap="lg">
      <Stack gap="xs">
        <Typography variant="title" as="h1" size="xl">{title}</Typography>
        <Typography size="sm" tone="muted">{lead}</Typography>
      </Stack>
      {action}
    </Row>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <Stack as="section" gap="md" aria-labelledby={id}>
      <Typography variant="heading" as="h2" size="lg" id={id}>{title}</Typography>
      {children}
    </Stack>
  );
}

export function StatTile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <Card elevation="none">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle>{value}</CardTitle>
        {note && <Typography variant="caption" tone="muted">{note}</Typography>}
      </CardHeader>
    </Card>
  );
}

/** Right-aligned tabular figures, for a numeric table column: use it in the heading and the cells alike. */
export function Numeric({ children }: { children: ReactNode }) {
  return (
    <Row justify="end">
      <Typography as="span" size="sm" tone="inherit" tabular>{children}</Typography>
    </Row>
  );
}

/**
 * Sizes a chart across the full column and names it for assistive tech. `label` says what the chart shows;
 * keep the same numbers reachable in a table on the screen, because everything inside the frame is one image.
 */
export function ChartFrame({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <AspectRatio ratio={16 / 5} role="img" aria-label={label}>
      {children}
    </AspectRatio>
  );
}

export type Bar = {
  /** Stable key, such as an ISO date. */
  id: string;
  /** What the bar stands for, such as "Mon 2 Nov". Shown with the value on hover. */
  name: string;
  /** A whole-number count. */
  value: number;
  /** Axis label that starts under this bar. Label a few bars, not every one. */
  tick?: string;
};

// The share of each bar's slot left empty, so neighbouring bars don't touch.
const barGap = 0.2;

const chartLayout: CSSProperties = {
  boxSizing: "border-box",
  display: "grid",
  gridTemplateColumns: "var(--size-md) minmax(0, 1fr)",
  gridTemplateRows: "minmax(0, 1fr) auto",
  columnGap: "var(--spacing-sm)",
  rowGap: "var(--spacing-xs)",
  width: "100%",
  height: "100%",
  // Room for the top value label, which is centred on the top gridline.
  paddingBlockStart: "var(--spacing-sm)",
};

const plotStyle: CSSProperties = { position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", overflow: "visible" };

/** Gridline values for counts: zero up to the first round number at or above the largest, in at most three steps. */
function gridlines(largest: number) {
  const target = Math.max(largest, 1) / 3;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const round = [1, 2, 5, 10].map((multiple) => multiple * magnitude).find((candidate) => candidate >= target);
  const step = Math.max(1, round ?? 10 * magnitude);
  const top = Math.ceil(Math.max(largest, 1) / step) * step;
  return { top, lines: Array.from({ length: top / step + 1 }, (_, index) => index * step) };
}

/**
 * A single-series bar chart of counts, drawn in SVG. Put it in a ChartFrame.
 * The SVG holds only the bars and gridlines and stretches to the frame; the axis text is set outside it,
 * so it stays at the type scale's size whatever the chart's width.
 */
export function BarChart({ bars }: { bars: Bar[] }) {
  if (bars.length === 0) return null;

  const { top, lines } = gridlines(Math.max(...bars.map((bar) => bar.value)));

  // Each axis label gets the columns up to the next label. One squeezed into a short tail is dropped.
  const ticks = bars
    .flatMap((bar, index) => (bar.tick ? [{ index, text: bar.tick }] : []))
    .map((tick, position, all) => ({ ...tick, span: (all[position + 1]?.index ?? bars.length) - tick.index }));
  const widestSpan = Math.max(0, ...ticks.map((tick) => tick.span));

  return (
    <div style={chartLayout}>
      <div style={{ position: "relative" }}>
        {lines.map((line) => (
          <div
            key={line}
            style={{ position: "absolute", insetInlineEnd: 0, bottom: `${(line / top) * 100}%`, display: "flex", transform: "translateY(50%)" }}
          >
            <Typography as="span" size="xs" tone="muted" tabular>{line}</Typography>
          </div>
        ))}
      </div>

      <div style={{ position: "relative" }}>
        {/* In the viewBox one unit across is one bar's slot and one unit up is a count of one. */}
        <svg viewBox={`0 0 ${bars.length} ${top}`} preserveAspectRatio="none" aria-hidden="true" style={plotStyle}>
          {lines.map((line) => (
            <line
              key={line}
              x1={0}
              x2={bars.length}
              y1={top - line}
              y2={top - line}
              vectorEffect="non-scaling-stroke"
              style={{ stroke: "var(--container-border)" }}
            />
          ))}
          {bars.map((bar, index) => (
            <rect
              key={bar.id}
              x={index + barGap / 2}
              y={top - bar.value}
              width={1 - barGap}
              height={bar.value}
              style={{ fill: "var(--dataviz-1-main)" }}
            >
              <title>{`${bar.name}: ${bar.value}`}</title>
            </rect>
          ))}
        </svg>
      </div>

      <div style={{ gridColumn: 2 }}>
        <Grid cols={`repeat(${bars.length}, minmax(0, 1fr))`} gap="none">
          {ticks
            .filter((tick) => tick.span * 2 >= widestSpan)
            .map((tick) => (
              <div key={tick.index} style={{ gridColumn: `${tick.index + 1} / span ${tick.span}`, whiteSpace: "nowrap" }}>
                <Typography as="span" size="xs" tone="muted">{tick.text}</Typography>
              </div>
            ))}
        </Grid>
      </div>
    </div>
  );
}
