# Table Styling

## Overview

`Table` styling is split across the root table element, row borders, and alignment-aware heading and data cells. The public contract is small and mostly semantic.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--border-color` | `TableRow` | Row separators. |

## Part-Level Variables

- `Table`: keeps the native shrink-to-fit size; stretch it with `width: 100%` or `height: 100%` on your class or in `style`.
- `TableRow`: applies row borders through `--border-color`.
- `TableHeading`: owns heading padding. Inside `TableHead` it draws the line under the row itself, so the line stays with sticky headings.
- `TableData`: owns cell padding.

## State And Variant Interaction

- Cells align to the start and inherit `text-align`, headings too, unlike the centered native `<th>`: set it on the `Table` or a `TableRow` for many cells, or on a cell, like `style={{ textAlign: 'end' }}` for an amount.
- `TableData` and `TableHeading` have the same `--spacing-6` padding on all sides, the first and last cells too. For cells flush with the table's edges, use your class: `.my-table :is(td, th):first-child { padding-inline-start: 0; }` and `.my-table :is(td, th):last-child { padding-inline-end: 0; }`.
- A width or height from your class affects layout but does not change the semantic structure.

## Examples

<!-- example: table/examples.css -->
```css
.brandTable {
  --border-color: var(--separator-opaque);
}
```
<!-- /example -->

<!-- example: table/styling-examples.css -->
```css
.compactTable td,
.compactTable th {
  padding: var(--spacing-4);
}
```
<!-- /example -->

## Do Not Override

- Do not remove row separators without checking scanability.
- Do not rely only on visual alignment if semantic heading structure is already weak.
- Do not force table styling into grid-like interaction semantics that the component does not own.
