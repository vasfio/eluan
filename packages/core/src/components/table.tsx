import * as React from "react"
import * as stylex from "@stylexjs/stylex"

import { motion } from "./motion-shared"

export type TableProps = Omit<
  React.HTMLAttributes<HTMLTableElement>,
  "className" | "style"
>

export type TableSectionProps = Omit<
  React.HTMLAttributes<HTMLTableSectionElement>,
  "className" | "style"
>

export type TableRowProps = Omit<
  React.HTMLAttributes<HTMLTableRowElement>,
  "className" | "style"
>

export type TableHeadProps = Omit<
  React.ThHTMLAttributes<HTMLTableCellElement>,
  "className" | "style"
> & {
  /** `"right"` for a numeric column: use it on the heading and on every cell. */
  align?: "left" | "center" | "right"
  highlighted?: boolean
  width?: "auto" | "feature"
}

export type TableCellProps = Omit<
  React.TdHTMLAttributes<HTMLTableCellElement>,
  "className" | "style"
> & {
  /** `"right"` for a numeric column: use it on the heading and on every cell. */
  align?: "left" | "center" | "right"
  highlighted?: boolean
  weight?: "normal" | "medium"
}

export type TableCaptionProps = Omit<
  React.HTMLAttributes<HTMLTableCaptionElement>,
  "className" | "style"
>

const styles = stylex.create({
  wrapper: {
    overflow: "auto",
    position: "relative",
    width: "100%",
  },
  table: {
    captionSide: "bottom",
    fontSize: "var(--font-size-sm)",
    // Digits of equal width, so figures line up down a column.
    fontVariantNumeric: "tabular-nums",
    letterSpacing: "var(--letter-spacing-sm)",
    lineHeight: "var(--line-height-sm)",
    width: "100%",
  },
  footer: {
    backgroundColor: "var(--container-bg-alt)",
    borderTopColor: "var(--container-border)",
    borderTopStyle: "solid",
    borderTopWidth: 1,
    fontWeight: 500,
  },
  row: {
    borderBottomColor: "var(--container-border)",
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
    // Rows change colour only (motion.state); hover is gated behind
    // (hover: hover) and (pointer: fine). Selection is an attribute
    // condition and outranks hover.
    backgroundColor: {
      default: null,
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "var(--interactive-bg-hover)",
      },
    },
    "[data-state=selected]": {
      backgroundColor: "var(--interactive-bg-selected)",
      color: "var(--interactive-fg-selected)",
    },
  },
  // Headings label the columns; a step smaller and shorter than the rows, so
  // the data carries the table.
  head: {
    color: "var(--interactive-fg-alt)",
    fontSize: "var(--font-size-xs)",
    fontWeight: 400,
    height: "var(--size-lg)",
    letterSpacing: "var(--letter-spacing-xs)",
    lineHeight: "var(--line-height-xs)",
    paddingInline: "var(--spacing-md)",
    textAlign: "left",
    verticalAlign: "middle",
    ":has([role=checkbox])": {
      paddingRight: 0,
    },
  },
  headCenter: {
    textAlign: "center",
  },
  headRight: {
    textAlign: "right",
  },
  headFeature: {
    width: "12.5rem",
  },
  highlighted: {
    backgroundColor: "var(--interactive-bg-alt2)",
  },
  cell: {
    paddingBlock: "var(--spacing-md)",
    paddingInline: "var(--spacing-md)",
    verticalAlign: "middle",
    ":has([role=checkbox])": {
      paddingRight: 0,
    },
  },
  cellCenter: {
    textAlign: "center",
  },
  cellRight: {
    textAlign: "right",
  },
  cellMedium: {
    fontWeight: 500,
  },
  caption: {
    color: "var(--interactive-fg-alt)",
    fontSize: "var(--font-size-sm)",
    marginTop: "var(--spacing-md)",
  },
})

const Table = React.forwardRef<
  HTMLTableElement,
  TableProps
>(({ ...props }, ref) => (
  <div {...stylex.props(styles.wrapper)}>
    <table
      ref={ref}
      {...props}
      {...stylex.props(styles.table)}
    />
  </div>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  TableSectionProps
>(({ ...props }, ref) => (
  <thead ref={ref} {...props} />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  TableSectionProps
>(({ ...props }, ref) => (
  <tbody
    ref={ref}
    {...props}
  />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  TableSectionProps
>(({ ...props }, ref) => (
  <tfoot
    ref={ref}
    {...props}
    {...stylex.props(styles.footer)}
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  TableRowProps
>(({ ...props }, ref) => (
  <tr
    ref={ref}
    {...props}
    {...stylex.props(styles.row, motion.state)}
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  TableHeadProps
>(({ align = "left", highlighted = false, width = "auto", ...props }, ref) => (
  <th
    ref={ref}
    {...props}
    {...stylex.props(
      styles.head,
      align === "center" && styles.headCenter,
      align === "right" && styles.headRight,
      highlighted && styles.highlighted,
      width === "feature" && styles.headFeature
    )}
  />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  TableCellProps
>(({ align = "left", highlighted = false, weight = "normal", ...props }, ref) => (
  <td
    ref={ref}
    {...props}
    {...stylex.props(
      styles.cell,
      align === "center" && styles.cellCenter,
      align === "right" && styles.cellRight,
      highlighted && styles.highlighted,
      weight === "medium" && styles.cellMedium
    )}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  TableCaptionProps
>(({ ...props }, ref) => (
  <caption
    ref={ref}
    {...props}
    {...stylex.props(styles.caption)}
  />
))
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
