# Pagination Styling

## Overview

`PaginationLink` takes its look from `Button`, with `size` and `variant` inherited from `Pagination` through custom properties. The pagination-specific layer controls the row layout and the square shape of the links.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--pagination-item-size` | `Pagination`, `PaginationItem` | the side of a link for the `size` of `Pagination`, and the minimum width of every item |
| `--pagination-font-size` | `Pagination`, `PaginationItem` | the font size of a link for the `size` of `Pagination` |
| `--pagination-color` | `Pagination`, `PaginationItem` | the text color of a link for the `variant` of `Pagination` |
| `--button-size`, `--button-padding-inline`, `--button-font-size`, `--button-line-height` | `Pagination`, `PaginationLink` | the size properties of [Button](../button/styling.md) for the `size` of `Pagination` |
| `--button-fill-color`, `--button-fill-background-color`, `--button-accent-color`, `--button-outline-border-color`, `--button-ghost-background-color`, `--button-tint-background-color` and their states | `Pagination`, `PaginationLink` | the variant properties of [ButtonBase](../button-base/styling.md) for the `variant` of `Pagination` |
| `--spacing-2` | `PaginationList` | gap between items |
| `--padding-inline` | `PaginationLink` | set to `0` so the box is square |
| `--icon-size` | `PaginationLink` | icon size, a third of the button height |

## Part-Level Variables

### `Pagination`

The `<nav>` styles nothing itself. For its `size` and `variant`, through `data-size` and `data-variant`, it sets `--pagination-item-size`, `--pagination-font-size` and `--pagination-color` to the side, font size and color of a link, so content placed next to the list keeps its own look. It also sets the size and variant properties of `Button` and `ButtonBase`, which the links inherit. Put layout styles on it when it holds more than the list, for example a status `Text` next to `PaginationList`.

### `PaginationList`

A flex row with `--spacing-2` between the items, without list markers and without the browser margin and padding.

### `PaginationItem`

A flex `<li>` that centers its content, gives it the font, weight and color of a link, and is at least as wide as a link, so an item with `…` takes the place of a page without shifting the row. The width follows the `size` of `Pagination`: a link with a smaller `size` of its own still sits in an item as wide as the root's links. Style it to hide an item or move it in the row, for example `margin-inline-start: auto`.

### `PaginationLink`

A square `Button` with the `transparent` appearance, and `fill` when `current`; `appearance` overrides both. A link with `aria-disabled='true'` and a `<button disabled>` rendered through `asChild` get the disabled look of `Button`.

## State And Variant Interaction

- `size` and `variant` flow from `Pagination` into every `PaginationLink` through the inherited properties; a link with its own `size` or `variant` has its own `data-size` or `data-variant` and overrides them
- the current page changes the link appearance to `fill`
- the ellipsis stays visually passive; a status text is your own `Text`, styled by you

## Examples

### Secondary pagination with a status text

`variant='secondary'` on the root applies to both arrows. The status between them is a `Text` inside a `PaginationItem`, with its own padding and color.

<!-- example: pagination/secondary-pagination-text.tsx -->
```tsx
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import {
  Icon,
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  Text,
} from '@vega-ui/react';
import { useState } from 'react';

export default function SecondaryPaginationText() {
  const total = 20;
  const [page, setPage] = useState(3);

  return (
    <Pagination aria-label='Gallery pages' variant='secondary'>
      <PaginationList>
        <PaginationItem>
          <PaginationLink asChild>
            <button type='button' aria-label='Previous page' disabled={page === 1} onClick={() => setPage(page - 1)}>
              <Icon><ChevronLeftIcon /></Icon>
            </button>
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <Text textStyle='label-lg' aria-live='polite' style={{ paddingInline: 'var(--spacing-8)', color: 'var(--color-secondary-500)', whiteSpace: 'nowrap' }}>
            Page {page} of {total}
          </Text>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink asChild>
            <button type='button' aria-label='Next page' disabled={page === total} onClick={() => setPage(page + 1)}>
              <Icon><ChevronRightIcon /></Icon>
            </button>
          </PaginationLink>
        </PaginationItem>
      </PaginationList>
    </Pagination>
  );
}
```
<!-- /example -->

## Do Not Override

- styling the ellipsis like an interactive page item
- making page links non-square without product intent
- removing the visual difference between the current page and the others
