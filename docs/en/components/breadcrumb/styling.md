# Breadcrumb Styling

## Overview

`BreadcrumbLink` is a `Link` with breadcrumb colors: every level in the secondary label color, the underline of `Link` shown only on hover, and no underline on the current page. `Breadcrumb` sets the text size, and `BreadcrumbList` keeps the trail on one line with an ellipsis for names that do not fit.

## Public CSS Variables

There are no dedicated `--breadcrumb-*` public variables. The links take their colors from the `Link` variables, which `BreadcrumbLink` sets:

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--link-color` | `BreadcrumbLink` | text color at rest, `--label-secondary` |
| `--link-hover-color` | `BreadcrumbLink` | text and underline color on hover, `--label-primary`; the current page keeps `--link-color` |
| `--link-decoration-color` | `BreadcrumbLink` | underline color at rest, `transparent` |
| `--spacing-6` | `BreadcrumbList` | gap between items and separators |
| `--label-tertiary` | `BreadcrumbSeparator` | separator color |

## Part-Level Variables

### `Breadcrumb`

The `<nav>` sets the font, and the text size from `size` through `data-size`: the `--control-<size>-font-size` and `--control-<size>-line-height` tokens of the theme, the same text as the controls of that size, so a trail next to a button or a field lines up with its text.

### `BreadcrumbList`

A one-line grid: every item is as wide as its content, and an item with a link shrinks below it only when the row does not fit. Separators and other content, such as a menu button, keep their width. No list markers, margin or padding.

### `BreadcrumbItem`

A flex `<li>`. One that holds a `BreadcrumbLink` can shrink with it; one with other content keeps its width. Style it to hide a level, for example in a container query.

### `BreadcrumbLink`

One line with `text-overflow: ellipsis`. Its vertical padding makes the target at least 24px tall, so the trail is as tall as its targets and nothing sticks out of `Breadcrumb` into a scroll container around it. `overflow-x: clip` cuts the long text without making a scroll container. A `<button>` rendered through `asChild` loses its border, background and side padding and takes the font of the trail, so a menu trigger looks like the other levels.

### `BreadcrumbSeparator`

A flex `<li>` that centers the glyph vertically, in `--label-tertiary`, and cannot be selected. A glyph sized in `em` follows `size`.

## State And Variant Interaction

- `size` changes the text size; the gaps stay the same
- hover darkens the link to `--link-hover-color` and shows the underline with the `Link` offset animation
- `current` keeps the link color and never shows the underline
- focus shows the `Link` focus outline

## Examples

### Recolored current page

A class on `Breadcrumb` sets `--link-color` on the current page, so it is drawn in the primary label color while the other levels keep theirs.

<!-- example: breadcrumb/custom-separator.tsx -->
```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@vega-ui/react';
import './examples.css';

export default function CustomSeparator() {
  return (
    <Breadcrumb aria-label='Breadcrumb' size='sm' className='breadcrumbStrongCurrent'>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href='#settings'>Settings</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='#team'>Team</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='#roles' current>Roles</BreadcrumbLink></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```
<!-- /example -->

## Do Not Override

- `overflow` on `BreadcrumbLink`: `hidden` makes a scroll container that find-in-page can scroll inside the link
- the vertical padding of `BreadcrumbLink`: it keeps the target 24px tall and the hover underline unclipped
- `color` on the links directly: it fixes one color for every state; set the `--link-*` variables instead
