// Pieces every screen shares.
// eluan: composed, no component for page header, section, stat tile, numeric cell or invoice status
import { Badge, Card, CardDescription, CardHeader, CardTitle, Row, Stack, Typography } from "@eluan/core";
import type { ReactNode } from "react";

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

// A headline figure. Format the value before passing it in; the note says what it covers or compares to.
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

// Right-aligned tabular figures for a numeric table column. Use it in the TableHead and in every cell
// of the column; pass weight="medium" in the TableHead and TableFooter, whose text is medium weight.
export function Numeric({ children, weight }: { children: ReactNode; weight?: "normal" | "medium" }) {
  return (
    <Row justify="end">
      <Typography as="span" size="sm" tone="inherit" weight={weight} tabular>{children}</Typography>
    </Row>
  );
}

// One Badge variant per invoice state, on every screen.
export type InvoiceStatus = "paid" | "pending" | "overdue";

const invoiceStatusBadge = {
  paid: { variant: "positive", label: "Paid" },
  pending: { variant: "caution", label: "Pending" },
  overdue: { variant: "destructive", label: "Overdue" },
} as const;

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const { variant, label } = invoiceStatusBadge[status];
  return <Badge variant={variant}>{label}</Badge>;
}
