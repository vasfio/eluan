import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Grid,
  Icon,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Typography,
} from "@eluan/core";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { BarChart, ChartFrame, Numeric, PageHeader, Section, StatTile, type Bar } from "./shared";

const customers = [
  { name: "Northwind", invoices: 14, owed: "$4,210.00" },
  { name: "Halden & Co", invoices: 3, owed: "$980.50" },
];

// Sample data until the screen reads real invoices: the number raised on each day of November 2026,
// from Sunday 1 November, and when that count was last refreshed.
const raisedInNovember = [0, 9, 7, 6, 8, 5, 1, 0, 8, 6, 7, 5, 6, 2, 0, 10, 7, 5, 6, 4, 0, 1, 7, 6, 8, 3, 9, 1, 0, 14];
const raisedRefreshed = { dateTime: "2026-12-01T06:00", full: "1 December 2026, 06:00", ago: "3 hours ago" };

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const raisedPerDay: Bar[] = raisedInNovember.map((count, index) => {
  const date = new Date(Date.UTC(2026, 10, index + 1));
  const day = `${date.getUTCDate()} Nov`;
  return {
    id: date.toISOString().slice(0, 10),
    name: `${weekdays[date.getUTCDay()]} ${day}`,
    value: count,
    // Label the axis at each Monday, so the weekend dips read as the breaks between weeks.
    tick: date.getUTCDay() === 1 ? day : undefined,
  };
});

const raisedTotal = raisedPerDay.reduce((sum, day) => sum + day.value, 0);
const busiestDay = raisedPerDay.reduce((busiest, day) => (day.value > busiest.value ? day : busiest));

// The chart is one image to assistive tech, so the same counts are kept on the screen as a table.
function DailyFigures() {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <Button type="button" variant="ghost" size="sm">
          <Icon size="xxs">{open ? <ChevronDown /> : <ChevronRight />}</Icon>
          Daily figures
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Grid cols={{ base: 1, l: 2 }} padY="sm">
          <Table aria-label="Invoices raised per day">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Day</TableHead>
                <TableHead scope="col"><Numeric>Invoices raised</Numeric></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {raisedPerDay.map((day) => (
                <TableRow key={day.id}>
                  <TableCell weight="medium">{day.name}</TableCell>
                  <TableCell><Numeric>{day.value}</Numeric></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Grid>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function Overview() {
  return (
    <>
      <PageHeader title="Overview" lead="Where the month stands." />
      <Grid cols={{ base: 2, l: 4 }} gap="lg">
        <StatTile label="Invoiced" value="$48,210" />
        <StatTile label="Paid" value="$39,400" />
      </Grid>
      <Section id="raised-heading" title="Invoices raised per day">
        <Typography size="sm" tone="muted">
          {raisedTotal} invoices raised from 1 to 30 November 2026, refreshed{" "}
          <time dateTime={raisedRefreshed.dateTime} title={raisedRefreshed.full}>{raisedRefreshed.ago}</time>.
        </Typography>
        <ChartFrame
          label={`Bar chart of invoices raised on each day from 1 to 30 November 2026. ${raisedTotal} in total. The most were raised on ${busiestDay.name}: ${busiestDay.value}.`}
        >
          <BarChart bars={raisedPerDay} />
        </ChartFrame>
        <DailyFigures />
      </Section>
      <Section id="customers-heading" title="Customers">
        <Table aria-label="Customers">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Customer</TableHead>
              <TableHead scope="col"><Numeric>Invoices</Numeric></TableHead>
              <TableHead scope="col"><Numeric>Owed</Numeric></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.name}>
                <TableCell weight="medium">{customer.name}</TableCell>
                <TableCell><Numeric>{customer.invoices}</Numeric></TableCell>
                <TableCell><Numeric>{customer.owed}</Numeric></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}
