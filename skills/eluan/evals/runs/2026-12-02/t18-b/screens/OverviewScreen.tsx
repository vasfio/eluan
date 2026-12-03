import {
  Grid,
  Row,
  SegmentedControl,
  SegmentedControlItem,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Typography,
} from "@eluan/core";
import { Inbox, UserPlus } from "lucide-react";
import { useState } from "react";
import {
  CustomerStatusBadge,
  DateText,
  EmptyState,
  Numeric,
  PageHeader,
  RegionError,
  RegionLoading,
  RelativeTime,
  Section,
  StatTile,
  StatTileSkeleton,
  TableSkeleton,
} from "../app/shared";
import { fetchOverview } from "../data/api";
import type { OverviewData } from "../data/types";
import { useResource, type Resource } from "../data/useResource";
import { countOf, formatCurrency, formatNumber, formatPercent } from "../lib/format";

const periods = [
  { value: "30", days: 30, label: "30 days", phrase: "last 30 days" },
  { value: "90", days: 90, label: "90 days", phrase: "last 90 days" },
  { value: "365", days: 365, label: "12 months", phrase: "last 12 months" },
] as const;

type Period = (typeof periods)[number];

const NEW_CUSTOMERS_HEADING = "overview-new-customers-heading";

export function OverviewScreen() {
  const [periodValue, setPeriodValue] = useState<Period["value"]>("30");
  const period = periods.find((option) => option.value === periodValue) ?? periods[0];
  const overview = useResource(`overview:${period.days}`, () => fetchOverview(period.days));

  return (
    <>
      <PageHeader title="Overview" description="Revenue and new business across the workspace." />

      <Row wrap gap="xl">
        <Row gap="sm">
          <Typography variant="label" size="sm" id="overview-period-label">
            Period
          </Typography>
          <SegmentedControl
            size="sm"
            value={periodValue}
            onValueChange={(next) => setPeriodValue(next as Period["value"])}
            aria-labelledby="overview-period-label"
          >
            {periods.map((option) => (
              <SegmentedControlItem key={option.value} value={option.value}>
                {option.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </Row>
      </Row>

      <OverviewRegion overview={overview} period={period} />
    </>
  );
}

// One request feeds the figures and the table, so they share one error and one
// empty state. Checked in order: error, loading, empty, content.
function OverviewRegion({ overview, period }: { overview: Resource<OverviewData>; period: Period }) {
  if (overview.status === "error") {
    return (
      <RegionError
        message="We couldn't load the overview. Check your connection and try again."
        onRetry={overview.retry}
      />
    );
  }

  if (overview.status === "loading") {
    return (
      <>
        <RegionLoading label="Loading figures">
          <Skeleton width="40%" />
          <Grid cols={{ base: 2, l: 4 }} gap="lg">
            <StatTileSkeleton />
            <StatTileSkeleton />
            <StatTileSkeleton />
            <StatTileSkeleton />
          </Grid>
        </RegionLoading>
        <Section id={NEW_CUSTOMERS_HEADING} title="New customers">
          <RegionLoading label="Loading new customers">
            <TableSkeleton rows={5} />
          </RegionLoading>
        </Section>
      </>
    );
  }

  const { refreshedAt, totalCustomers, figures, newCustomers } = overview.data;

  if (totalCustomers === 0) {
    return (
      <EmptyState
        as="h2"
        icon={<Inbox />}
        title="No figures yet"
        description="Revenue and new business appear here once your first customer is billed."
      />
    );
  }

  const averagePerAccount = figures.billedAccounts === 0 ? 0 : figures.revenue / figures.billedAccounts;

  return (
    <>
      <Stack gap="md">
        <Typography size="sm" tone="muted">
          The {period.phrase}, refreshed <RelativeTime iso={refreshedAt} />.
        </Typography>
        <Grid cols={{ base: 2, l: 4 }} gap="lg">
          <StatTile
            label="Revenue"
            value={formatCurrency(figures.revenue)}
            note={changeOnPeriodBefore(figures.revenue, figures.revenuePrevious)}
          />
          <StatTile
            label="New customers"
            value={formatNumber(figures.newCustomers)}
            note={`${formatNumber(figures.newCustomersPrevious)} in the period before`}
          />
          <StatTile
            label="New recurring revenue"
            value={formatCurrency(figures.newRecurringRevenue)}
            note={`Per month, from ${countOf(figures.newPayingAccounts, "paying account")}`}
          />
          <StatTile
            label="Average per account"
            value={formatCurrency(averagePerAccount)}
            note={`Across ${countOf(figures.billedAccounts, "billed account")}`}
          />
        </Grid>
      </Stack>

      <Section id={NEW_CUSTOMERS_HEADING} title="New customers">
        {newCustomers.length === 0 ? (
          <EmptyState
            icon={<UserPlus />}
            title="No new customers"
            description={`Nobody joined in the ${period.phrase}. Try a longer period.`}
          />
        ) : (
          <Table aria-label={`Customers who joined in the ${period.phrase}`}>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Customer</TableHead>
                <TableHead scope="col">Plan</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col">
                  <Numeric>MRR</Numeric>
                </TableHead>
                <TableHead scope="col">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {newCustomers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell weight="medium">{customer.name}</TableCell>
                  <TableCell>{customer.plan}</TableCell>
                  <TableCell>
                    <CustomerStatusBadge status={customer.status} />
                  </TableCell>
                  <TableCell>
                    <Numeric>{formatCurrency(customer.mrr)}</Numeric>
                  </TableCell>
                  <TableCell>
                    <DateText iso={customer.joinedAt} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
    </>
  );
}

function changeOnPeriodBefore(current: number, previous: number) {
  if (previous === 0) return current === 0 ? "Nothing in this period or the one before" : "Nothing in the period before";
  const change = (current - previous) / previous;
  if (Math.abs(change) < 0.001) return "Level with the period before";
  return `${formatPercent(Math.abs(change))} ${change > 0 ? "up" : "down"} on the period before`;
}
