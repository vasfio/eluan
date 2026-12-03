// The pieces every screen is built from. Screens import these; they never
// declare their own page header, section, tile, table cell or empty state.
//
// eluan: composed, no component for page header, section, region states,
// empty state, stat tile, numeric cell or form column
import {
  Badge,
  Banner,
  Box,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Grid,
  Icon,
  Row,
  Skeleton,
  Stack,
  Typography,
  VisuallyHidden,
} from "@eluan/core";
import type { ReactNode } from "react";
import type { CustomerStatus } from "../data/types";
import { formatDate, formatDateTime, formatRelative } from "../lib/format";

/* Page structure */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <Row as="header" justify="between" align="start" wrap gap="lg">
      <Stack gap="xs">
        <Typography variant="title" as="h1" size="xl">
          {title}
        </Typography>
        {description && (
          <Typography size="sm" tone="muted">
            {description}
          </Typography>
        )}
      </Stack>
      {actions}
    </Row>
  );
}

/** A titled block of a screen. `id` goes on the heading and names the section. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <Stack as="section" gap="md" aria-labelledby={id}>
      <Typography variant="heading" as="h2" size="lg" id={id}>
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

/** Holds a form or a settings group to half the content width on wide screens. */
export function FormColumn({ children }: { children: ReactNode }) {
  return <Grid cols={{ base: 1, xl: 2 }}>{children}</Grid>;
}

/* Region states. A region that loads data shows one of: error, loading, empty, content. */

export function RegionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Banner
      variant="destructive"
      position="inline"
      role="alert"
      action={
        <Button type="button" size="sm" variant="outline" onClick={onRetry}>
          Try again
        </Button>
      }
    >
      {message}
    </Banner>
  );
}

/** Wraps skeletons shaped like the content that is coming. `label` is announced, not shown. */
export function RegionLoading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack aria-busy="true">
      <VisuallyHidden role="status">{label}</VisuallyHidden>
      <Stack gap="md" aria-hidden="true">
        {children}
      </Stack>
    </Stack>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  as = "h3",
}: {
  /** One Lucide icon, decorative. */
  icon?: ReactNode;
  title: string;
  description: string;
  /** One Button at most. Primary on first use, outline for "Clear filters". */
  action?: ReactNode;
  /** Heading level: h3 inside a Section, h2 when it replaces a screen's sections. */
  as?: "h2" | "h3";
}) {
  return (
    <Stack align="center" gap="sm" pad="3xl">
      {icon && (
        <Icon size="md" tone="muted">
          {icon}
        </Icon>
      )}
      <Typography variant="subheading" as={as} size="base" align="center">
        {title}
      </Typography>
      <Typography size="sm" tone="muted" align="center">
        {description}
      </Typography>
      {action && <Box padY="sm">{action}</Box>}
    </Stack>
  );
}

/* Figures */

/** `value` arrives formatted: thousands separators, unit, no more precision than the tile needs. */
export function StatTile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <Card elevation="none">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle>{value}</CardTitle>
        {note && (
          <Typography variant="caption" tone="muted">
            {note}
          </Typography>
        )}
      </CardHeader>
    </Card>
  );
}

export function StatTileSkeleton() {
  return (
    <Card elevation="none">
      <CardHeader>
        <Stack gap="sm">
          <Skeleton width="50%" />
          <Skeleton width="70%" height="var(--size-sm)" />
          <Skeleton width="60%" />
        </Stack>
      </CardHeader>
    </Card>
  );
}

/* Tables */

/** Right-aligns a number in a table cell, and the heading above it. */
export function Numeric({ children }: { children: ReactNode }) {
  return (
    <Row justify="end">
      <Typography as="span" size="sm" tone="inherit" tabular>
        {children}
      </Typography>
    </Row>
  );
}

export function TableSkeleton({ rows }: { rows: number }) {
  return (
    <Stack gap="sm">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} height="var(--size-sm)" />
      ))}
    </Stack>
  );
}

/* Status. One Badge variant per state, on every screen. */

export const customerStatuses = {
  active: { label: "Active", variant: "positive" },
  trial: { label: "Trial", variant: "informative" },
  past_due: { label: "Past due", variant: "destructive" },
} as const satisfies Record<CustomerStatus, { label: string; variant: string }>;

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  const { label, variant } = customerStatuses[status];
  return <Badge variant={variant}>{label}</Badge>;
}

/* Dates */

/** A calendar date, such as the day an account joined. */
export function DateText({ iso }: { iso: string }) {
  return <time dateTime={iso}>{formatDate(iso)}</time>;
}

/** When something last changed: "3 hours ago", with the full date on hover. */
export function RelativeTime({ iso }: { iso: string }) {
  return (
    <time dateTime={iso} title={formatDateTime(iso)}>
      {formatRelative(iso)}
    </time>
  );
}
