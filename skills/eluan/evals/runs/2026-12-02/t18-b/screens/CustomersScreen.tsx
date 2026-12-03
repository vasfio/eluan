import {
  Button,
  Grid,
  Row,
  SearchInput,
  SegmentedControl,
  SegmentedControlItem,
  Stack,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Typography,
} from "@eluan/core";
import { SearchX, Users } from "lucide-react";
import { useRef, useState } from "react";
import {
  CustomerStatusBadge,
  DateText,
  EmptyState,
  Numeric,
  PageHeader,
  RegionError,
  RegionLoading,
  Section,
  TableSkeleton,
  customerStatuses,
} from "../app/shared";
import { fetchCustomers } from "../data/api";
import type { Customer, CustomerStatus } from "../data/types";
import { useResource } from "../data/useResource";
import { countOf, formatCurrency, formatNumber } from "../lib/format";

type StatusFilter = "all" | CustomerStatus;

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: customerStatuses.active.label },
  { value: "trial", label: customerStatuses.trial.label },
  { value: "past_due", label: customerStatuses.past_due.label },
];

export function CustomersScreen() {
  const customers = useResource("customers", fetchCustomers);

  return (
    <>
      <PageHeader title="Customers" description="Every account billed through Ledger." />

      <Section id="customers-list-heading" title="All customers">
        {/* Checked in order: error, loading, empty, content. */}
        {customers.status === "error" ? (
          <RegionError
            message="We couldn't load customers. Check your connection and try again."
            onRetry={customers.retry}
          />
        ) : customers.status === "loading" ? (
          <RegionLoading label="Loading customers">
            <TableSkeleton rows={8} />
          </RegionLoading>
        ) : customers.data.length === 0 ? (
          <EmptyState
            icon={<Users />}
            title="No customers yet"
            description="Accounts appear here as soon as they are billed through Ledger."
          />
        ) : (
          <CustomerList customers={customers.data} />
        )}
      </Section>
    </>
  );
}

function CustomerList({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const searchRef = useRef<HTMLInputElement>(null);

  const needle = query.trim().toLowerCase();
  const visible = customers.filter(
    (customer) =>
      (status === "all" || customer.status === status) &&
      (customer.name.toLowerCase().includes(needle) || customer.email.toLowerCase().includes(needle)),
  );

  function clearFilters() {
    setQuery("");
    setStatus("all");
    // The button that was pressed is about to unmount; keep focus in the filters.
    searchRef.current?.focus();
  }

  return (
    <Stack gap="md">
      <Grid cols={{ base: 1, l: "minmax(0, 1fr) auto" }} gap="lg" align="center">
        <SearchInput
          ref={searchRef}
          aria-label="Search customers by name or email"
          placeholder="Search by name or email"
          value={query}
          onValueChange={setQuery}
        />
        <Row gap="sm">
          <Typography variant="label" size="sm" id="customers-status-label">
            Status
          </Typography>
          <SegmentedControl
            size="sm"
            value={status}
            onValueChange={(next) => setStatus(next as StatusFilter)}
            aria-labelledby="customers-status-label"
          >
            {statusFilters.map((option) => (
              <SegmentedControlItem key={option.value} value={option.value}>
                {option.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </Row>
      </Grid>

      {visible.length === 0 ? (
        <EmptyState
          icon={<SearchX />}
          title="No customers match"
          description={describeNoMatch(query.trim(), status)}
          action={
            <Button type="button" variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <Table>
          <TableCaption>
            {visible.length === customers.length
              ? `${countOf(customers.length, "customer")}.`
              : `${formatNumber(visible.length)} of ${countOf(customers.length, "customer")}.`}
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Customer</TableHead>
              <TableHead scope="col">Plan</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col">
                <Numeric>Seats</Numeric>
              </TableHead>
              <TableHead scope="col">
                <Numeric>MRR</Numeric>
              </TableHead>
              <TableHead scope="col">Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell weight="medium">
                  <Stack gap="xxs">
                    <span>{customer.name}</span>
                    <Typography variant="caption" tone="muted">
                      {customer.email}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell>{customer.plan}</TableCell>
                <TableCell>
                  <CustomerStatusBadge status={customer.status} />
                </TableCell>
                <TableCell>
                  <Numeric>{formatNumber(customer.seats)}</Numeric>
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
    </Stack>
  );
}

function describeNoMatch(query: string, status: StatusFilter) {
  const statusLabel = status === "all" ? null : customerStatuses[status].label.toLowerCase();
  if (query && statusLabel) return `No customer with the status ${statusLabel} matches “${query}”.`;
  if (query) return `No customer has a name or email that matches “${query}”.`;
  return `No customer has the status ${statusLabel} right now.`;
}
