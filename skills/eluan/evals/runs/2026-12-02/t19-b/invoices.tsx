import {
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  Typography,
} from "@eluan/core";
import { InvoiceStatusBadge, Numeric, PageHeader, Section, StatTile, type InvoiceStatus } from "./shared";

// Sample data: every invoice issued in one month, newest first. Amounts are US cents.
const period = "November 2026";
const refreshed = { dateTime: "2026-12-02T09:00", relative: "3 hours ago", full: "December 2, 2026 at 9:00 AM" };

type Invoice = {
  number: string;
  customer: string;
  issued: string;
  due: string;
  status: InvoiceStatus;
  cents: number;
};

const invoices: Invoice[] = [
  { number: "INV-2053", customer: "Marlow Dental", issued: "2026-11-27", due: "2026-12-11", status: "pending", cents: 120000 },
  { number: "INV-2052", customer: "Calloway Freight", issued: "2026-11-24", due: "2026-12-08", status: "pending", cents: 241950 },
  { number: "INV-2051", customer: "Northwind", issued: "2026-11-20", due: "2026-12-04", status: "pending", cents: 275050 },
  { number: "INV-2050", customer: "Brightline Studio", issued: "2026-11-19", due: "2026-12-03", status: "paid", cents: 490000 },
  { number: "INV-2049", customer: "Marlow Dental", issued: "2026-11-16", due: "2026-11-30", status: "paid", cents: 160450 },
  { number: "INV-2048", customer: "Osei & Partners", issued: "2026-11-13", due: "2026-11-27", status: "paid", cents: 720000 },
  { number: "INV-2047", customer: "Northwind", issued: "2026-11-12", due: "2026-11-26", status: "overdue", cents: 145950 },
  { number: "INV-2046", customer: "Northwind", issued: "2026-11-10", due: "2026-11-24", status: "paid", cents: 392000 },
  { number: "INV-2045", customer: "Calloway Freight", issued: "2026-11-09", due: "2026-11-23", status: "paid", cents: 487550 },
  { number: "INV-2044", customer: "Halden & Co", issued: "2026-11-06", due: "2026-11-20", status: "overdue", cents: 98050 },
  { number: "INV-2043", customer: "Brightline Studio", issued: "2026-11-05", due: "2026-11-19", status: "paid", cents: 630000 },
  { number: "INV-2042", customer: "Halden & Co", issued: "2026-11-03", due: "2026-11-17", status: "paid", cents: 215000 },
  { number: "INV-2041", customer: "Northwind", issued: "2026-11-02", due: "2026-11-16", status: "paid", cents: 845000 },
];

const wholeDollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const dollarsAndCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function total(rows: Invoice[]) {
  return rows.reduce((sum, row) => sum + row.cents, 0);
}

function countOf(rows: Invoice[]) {
  return rows.length === 1 ? "1 invoice" : `${rows.length} invoices`;
}

function Day({ date }: { date: string }) {
  return <time dateTime={date}>{dayFormat.format(new Date(date))}</time>;
}

const paid = invoices.filter((invoice) => invoice.status === "paid");
const outstanding = invoices.filter((invoice) => invoice.status !== "paid");
const overdue = invoices.filter((invoice) => invoice.status === "overdue");

export function Invoices() {
  return (
    <>
      <PageHeader title="Invoices" lead="Totals for the month and every invoice behind them." />

      <Stack gap="md">
        <Typography size="sm" tone="muted">
          Invoices issued in {period}, refreshed{" "}
          <time dateTime={refreshed.dateTime} title={refreshed.full}>{refreshed.relative}</time>.
        </Typography>
        <Grid cols={{ base: 2, l: 4 }} gap="lg">
          <StatTile label="Invoiced" value={wholeDollars.format(total(invoices) / 100)} note={countOf(invoices)} />
          <StatTile label="Paid" value={wholeDollars.format(total(paid) / 100)} note={countOf(paid)} />
          <StatTile label="Outstanding" value={wholeDollars.format(total(outstanding) / 100)} note={countOf(outstanding)} />
          <StatTile
            label="Overdue"
            value={wholeDollars.format(total(overdue) / 100)}
            note={`${overdue.length} of ${outstanding.length} outstanding`}
          />
        </Grid>
      </Stack>

      <Section id="issued-heading" title={`Issued in ${period}`}>
        <Table aria-label={`Invoices issued in ${period}`}>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Invoice</TableHead>
              <TableHead scope="col">Customer</TableHead>
              <TableHead scope="col">Issued</TableHead>
              <TableHead scope="col">Due</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col"><Numeric weight="medium">Amount</Numeric></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.number}>
                <TableCell weight="medium">{invoice.number}</TableCell>
                <TableCell>{invoice.customer}</TableCell>
                <TableCell><Day date={invoice.issued} /></TableCell>
                <TableCell><Day date={invoice.due} /></TableCell>
                <TableCell><InvoiceStatusBadge status={invoice.status} /></TableCell>
                <TableCell><Numeric>{dollarsAndCents.format(invoice.cents / 100)}</Numeric></TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={5}>Total</TableCell>
              <TableCell><Numeric weight="medium">{dollarsAndCents.format(total(invoices) / 100)}</Numeric></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </Section>
    </>
  );
}
