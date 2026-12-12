# Breadcrumb Anatomy

## Overview

`Breadcrumb` is a `<nav>` landmark with an ordered list of links to the levels above the current page. The root sets the text size, `BreadcrumbList` lays the trail out on one line, each `BreadcrumbItem` holds one link, and `BreadcrumbSeparator` draws the glyph between two items.

## Required Parts

### `Breadcrumb`

Required. Renders the `<nav>` and sets the text size of everything inside through `size`. Name it with `aria-label`; the library does not set one.

### `BreadcrumbList`

Required. Renders the `<ol>` and lays the items out on one line, without the browser list markers, margin and padding. When the trail does not fit, the long names shrink with an ellipsis and the short ones keep their width.

### `BreadcrumbItem`

Required around every link. Renders the `<li>`; put `className` or `style` on it to hide a level, for example on a narrow screen.

### `BreadcrumbLink`

Required for every level. Its content is the name of the level, or an icon with an `aria-label` of its own. Renders a `Link`, so it is an `<a>` with the underline of `Link`, shown here only on hover. `current` marks the current page with `aria-current='page'`. With `asChild` it renders the child instead: a router link, or a `<button type='button'>` that opens a `Menu`.

## Optional Parts

### `BreadcrumbSeparator`

Optional, but used between every two items in practice. Renders an `<li aria-hidden>` around the glyph you pass as `children`; the glyph is required, the library draws none. It goes directly in `BreadcrumbList`, not inside a `BreadcrumbItem`.

### `Menu`

Optional. A `Menu` inside a `BreadcrumbItem` lists hidden levels, behind a square transparent `Button` with `…`, or sibling pages, behind a `<button>` drawn as a breadcrumb link through `BreadcrumbLink asChild`.

## Composition Order

1. `Breadcrumb`
2. `BreadcrumbList`
3. repeated `BreadcrumbItem`, each with one `BreadcrumbLink` or one `Menu` inside
4. `BreadcrumbSeparator` directly in `BreadcrumbList`, between two items

## Valid Composition Patterns

The middle levels are collapsed into one item: a `Menu` whose trigger is a square transparent `Button` with `…`. The separators stand between the items, never inside them.

<!-- example: breadcrumb/hidden-levels-menu.tsx -->
```tsx
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import type { CSSProperties } from 'react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

const hidden = [
  { href: '#workspace', label: 'Workspace' },
  { href: '#projects', label: 'Projects' },
  { href: '#spring-release', label: 'Spring release' },
  { href: '#tasks', label: 'Tasks' },
];

export const layout = 'wide';

export default function HiddenLevelsMenu() {
  return (
    <Breadcrumb aria-label='Breadcrumb' size='sm'>
      <BreadcrumbList>
        <BreadcrumbItem>
          <Tooltip>
            <TooltipTrigger asChild>
              <BreadcrumbLink href='#home' aria-label='Home'>
                <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
              </BreadcrumbLink>
            </TooltipTrigger>
            <TooltipContent><Text textStyle='body-sm'>Home</Text></TooltipContent>
          </Tooltip>
        </BreadcrumbItem>
        {separator}
        <BreadcrumbItem>
          <Menu placement='bottom-start'>
            <MenuTrigger asChild>
              <Button
                square
                aria-label='Hidden levels'
                variant='secondary'
                appearance='transparent'
                style={{ '--button-height': '24px' } as CSSProperties}
              >
                …
              </Button>
            </MenuTrigger>
            <MenuContent aria-label='Hidden levels'>
              {hidden.map((level) => (
                <MenuItem key={level.href} asChild><a href={level.href}>{level.label}</a></MenuItem>
              ))}
            </MenuContent>
          </Menu>
        </BreadcrumbItem>
        {separator}
        <BreadcrumbItem><BreadcrumbLink href='#pricing-page'>Pricing page</BreadcrumbLink></BreadcrumbItem>
        {separator}
        <BreadcrumbItem><BreadcrumbLink href='#comments' current>Comments</BreadcrumbLink></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```
<!-- /example -->

## Invalid Composition Patterns

### A link placed directly in `BreadcrumbList`

An `<ol>` may hold only `<li>`. Wrap every link in `BreadcrumbItem`.

### `BreadcrumbSeparator` wrapped in `BreadcrumbItem`

`BreadcrumbSeparator` already renders an `<li>`, so the wrapper nests one list item inside another and the separator is counted as a level.

### A separator typed as text

A `/` or `>` written next to a link is read aloud by screen readers. Put the glyph in `BreadcrumbSeparator`, which hides it.

### An ellipsis that hides levels without a way to reach them

A plain `…` item hides the middle levels from everyone. Collapse them into a `Menu`, or make sure the link to the parent page still leads there.
