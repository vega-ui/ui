# Table Anatomy

## Overview

`Table` owns the shared alignment context for a semantic table structure. It is a [compound component](../../glossary.md#compound-component) because root and section parts cooperate through one data-display contract.

## Required Parts

### `Table`

Required. Owns alignment.

### `TableRow`

Required. Defines row structure inside header, body, or footer sections.

### `TableHeading` or `TableData`

Required. Provide the actual semantic cells for a row.

## Optional Parts

### `TableCaption`

Names the table with a native `<caption>`. Place it first inside `Table`; it sits above the table, aligned to the start.

### `TableHead`

Recommended for column labels and accessible column structure.

### `TableBody`

Recommended for data rows.

### `TableFoot`

Optional footer for totals, summaries, or aggregated values.

## Composition Order

1. `Table`
2. `TableCaption`
3. `TableHead`
4. `TableBody`
5. `TableFoot`
6. `TableRow`
7. `TableHeading`
8. `TableData`

## Valid Composition Patterns

<!-- example: table/summary-table-with-footer-totals.tsx -->
```tsx
import {
  Table,
  TableBody,
  TableData,
  TableFoot,
  TableHead,
  TableHeading,
  TableRow,
} from '@vega-ui/react';

const lines = [
  { item: 'Team plan · 12 seats', quantity: 12, unitPrice: 29 },
  { item: 'Extra storage · 500 GB', quantity: 1, unitPrice: 40 },
  { item: 'Priority support', quantity: 1, unitPrice: 99 },
];

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export default function SummaryTableWithFooterTotals() {
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const tax = subtotal * 0.2;

  return (
    <div style={{ width: '100%', border: '1px solid var(--separator-opaque)', borderRadius: 'var(--radius-4)', background: 'var(--surface-primary)' }}>
      <Table style={{ width: '100%', borderStyle: 'hidden' }}>
        <TableHead>
          <TableRow>
            <TableHeading scope='col'>Item</TableHeading>
            <TableHeading scope='col'>Qty</TableHeading>
            <TableHeading scope='col' style={{ textAlign: 'end' }}>Amount</TableHeading>
          </TableRow>
        </TableHead>
        <TableBody>
          {lines.map((line) => (
            <TableRow key={line.item}>
              <TableData>{line.item}</TableData>
              <TableData>{line.quantity}</TableData>
              <TableData style={{ textAlign: 'end', fontVariantNumeric: 'tabular-nums' }}>{currency.format(line.quantity * line.unitPrice)}</TableData>
            </TableRow>
          ))}
        </TableBody>
        <TableFoot>
          <TableRow>
            <TableHeading scope='row' colSpan={2} style={{ fontWeight: 400 }}>Subtotal</TableHeading>
            <TableData style={{ textAlign: 'end', fontVariantNumeric: 'tabular-nums' }}>{currency.format(subtotal)}</TableData>
          </TableRow>
          <TableRow>
            <TableHeading scope='row' colSpan={2} style={{ fontWeight: 400 }}>VAT 20%</TableHeading>
            <TableData style={{ textAlign: 'end', fontVariantNumeric: 'tabular-nums' }}>{currency.format(tax)}</TableData>
          </TableRow>
          <TableRow>
            <TableHeading scope='row' colSpan={2}>Total due</TableHeading>
            <TableData style={{ textAlign: 'end', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{currency.format(subtotal + tax)}</TableData>
          </TableRow>
        </TableFoot>
      </Table>
    </div>
  );
}
```
<!-- /example -->

## Invalid Composition Patterns

### Visual table layout without semantic table parts

This weakens native table meaning and often hurts accessibility.

### Mixing heading and data roles arbitrarily

Column labels should stay in `TableHeading` rather than becoming styled data cells.

### Treating `Table` like an interactive data grid

If the feature needs cell navigation, selection models, or richer grid behavior, choose `Grid` instead.
