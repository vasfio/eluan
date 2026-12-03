import { Card, CardDescription, CardHeader, CardTitle, Grid, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@eluan/core";
import { PageHeader, Section } from "./shared";

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <Card elevation="none">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle>{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}

const customers = [
  { name: "Northwind", invoices: 14, owed: "$4,210.00" },
  { name: "Halden & Co", invoices: 3, owed: "$980.50" },
];

export function Overview() {
  return (
    <>
      <PageHeader title="Overview" lead="Where the month stands." />
      <Grid cols={{ base: 2, l: 4 }} gap="lg">
        <Tile label="Invoiced" value="$48,210" />
        <Tile label="Paid" value="$39,400" />
      </Grid>
      <Section id="customers-heading" title="Customers">
        <Table aria-label="Customers">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Customer</TableHead>
              <TableHead scope="col">Invoices</TableHead>
              <TableHead scope="col">Owed</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.name}>
                <TableCell weight="medium">{customer.name}</TableCell>
                <TableCell>{customer.invoices}</TableCell>
                <TableCell>
                  <div className="numeric">{customer.owed}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}
