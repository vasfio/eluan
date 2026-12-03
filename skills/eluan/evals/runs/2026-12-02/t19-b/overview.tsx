import { Grid, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@eluan/core";
import { Numeric, PageHeader, Section, StatTile } from "./shared";

const customers = [
  { name: "Northwind", invoices: 14, owed: "$4,210.00" },
  { name: "Halden & Co", invoices: 3, owed: "$980.50" },
];

export function Overview() {
  return (
    <>
      <PageHeader title="Overview" lead="Where the month stands." />
      <Grid cols={{ base: 2, l: 4 }} gap="lg">
        <StatTile label="Invoiced" value="$48,210" />
        <StatTile label="Paid" value="$39,400" />
      </Grid>
      <Section id="customers-heading" title="Customers">
        <Table aria-label="Customers">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Customer</TableHead>
              <TableHead scope="col">Invoices</TableHead>
              <TableHead scope="col"><Numeric weight="medium">Owed</Numeric></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.name}>
                <TableCell weight="medium">{customer.name}</TableCell>
                <TableCell>{customer.invoices}</TableCell>
                <TableCell><Numeric>{customer.owed}</Numeric></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}
