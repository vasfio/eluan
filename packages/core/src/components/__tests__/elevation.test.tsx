import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../.."

describe("Card elevation", () => {
  it("styles the default, flat and pinned elevations differently", () => {
    render(
      <>
        <Card data-testid="auto">Auto</Card>
        <Card data-testid="flat" elevation="none">Flat</Card>
        <Card data-testid="pinned" elevation="md">Pinned</Card>
      </>
    )
    const classes = ["auto", "flat", "pinned"].map((id) => screen.getByTestId(id).className)
    expect(new Set(classes).size).toBe(3)
  })
})

describe("Table alignment", () => {
  it("accepts right alignment on headings and cells without changing the markup", () => {
    render(
      <Table aria-label="Totals">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Name</TableHead>
            <TableHead scope="col" align="right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Northwind</TableCell>
            <TableCell align="right">$4,210.00</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    const heading = screen.getByRole("columnheader", { name: "Amount" })
    const cell = screen.getByRole("cell", { name: "$4,210.00" })
    expect(heading).not.toHaveAttribute("align")
    expect(cell).not.toHaveAttribute("align")
    expect(heading.className).not.toBe(screen.getByRole("columnheader", { name: "Name" }).className)
    expect(cell.className).not.toBe(screen.getByRole("cell", { name: "Northwind" }).className)
  })
})
