---
"@vega-ui/react": major
---

**Breaking:** `Table`, `TableHeading` and `TableData` drop the `dataAlign` prop, the `data-align` attribute, `useTableContext` and `TableContextData`. Cells align with the native `text-align`: every cell inherits it and starts at the start, a `TableHeading` too, unlike the centered native `<th>`. Set it on the `Table` or a `TableRow` for many cells, or on a cell, like `style={{ textAlign: 'end' }}` for an amount. The last column is no longer aligned to the end by default, and a `data-align` of your own now stays on the cell.
