# Breadcrumb

## Doc Profile

`compound`

## Summary

`Breadcrumb` is a [compound component](../../glossary.md#compound-component) that shows where the current page sits in a hierarchy: a `<nav>` landmark with an ordered list of links from the top level down to the current page. It keeps no state and draws no icons: the app builds the trail, marks the current page with `current` and passes the glyph of every separator. The trail stays on one line, and a name that does not fit is shortened with an ellipsis.

## Imports

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  type BreadcrumbItemProps,
  type BreadcrumbLinkProps,
  type BreadcrumbListProps,
  type BreadcrumbProps,
  type BreadcrumbSeparatorProps,
  type BreadcrumbSize,
} from '@vega-ui/react';
```

## Exported Types

- `BreadcrumbProps`
- `BreadcrumbListProps`
- `BreadcrumbItemProps`
- `BreadcrumbLinkProps`
- `BreadcrumbSeparatorProps`
- `BreadcrumbSize`

## Minimal Composition

`Breadcrumb` renders the `<nav>`, named with `aria-label`; `BreadcrumbList` renders the `<ol>`, and each `BreadcrumbItem` is one `<li>` around a `BreadcrumbLink`. The first level is a house icon: a link with only an icon needs its own `aria-label`, and a `Tooltip` shows the same name on hover and focus. `current` marks the last link as the current page. Between the items goes a `BreadcrumbSeparator` with your glyph: here a chevron from `@vega-ui/icons`, cropped with `viewBox='6 0 12 24'` so it has no side padding and sized in `em` so it follows the text size. Its `directionalIcon` class mirrors it in right-to-left text with `.directionalIcon:dir(rtl) { transform: scaleX(-1); }`.

<!-- example: breadcrumb/minimal-composition.tsx -->
```tsx
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Icon,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import './examples.css';

export default function MinimalComposition() {
  return (
    <Breadcrumb aria-label='Breadcrumb'>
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
        <BreadcrumbSeparator>
          <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href='#projects'>Projects</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href='#spring-release' current>Spring release</BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```
<!-- /example -->

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own, with your separator glyph, and import that component everywhere. `MyBreadcrumbSeparator` holds the chevron, `MyBreadcrumbHome` draws the first level as a house icon with a tooltip, and `MyBreadcrumb` takes that level as `home` and the rest of the trail as `items`, marking the last one as the current page. See [Component recipes](../../recipes.md).

<!-- example: breadcrumb/recipe.tsx -->
```tsx
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Icon,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type BreadcrumbProps,
} from '@vega-ui/react';
import { Fragment } from 'react';
import './examples.css';

interface Crumb {
  label: string
  href: string
}

export function MyBreadcrumbSeparator() {
  return (
    <BreadcrumbSeparator>
      <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
    </BreadcrumbSeparator>
  );
}

export function MyBreadcrumbHome({ label, href }: Crumb) {
  return (
    <BreadcrumbItem>
      <Tooltip>
        <TooltipTrigger asChild>
          <BreadcrumbLink href={href} aria-label={label}>
            <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
          </BreadcrumbLink>
        </TooltipTrigger>
        <TooltipContent><Text textStyle='body-sm'>{label}</Text></TooltipContent>
      </Tooltip>
    </BreadcrumbItem>
  );
}

interface MyBreadcrumbProps extends BreadcrumbProps {
  home: Crumb
  items: Crumb[]
}

export function MyBreadcrumb({ home, items, ...props }: MyBreadcrumbProps) {
  const lastIndex = items.length - 1;

  return (
    <Breadcrumb {...props}>
      <BreadcrumbList>
        <MyBreadcrumbHome {...home} />
        {items.map((item, index) => (
          <Fragment key={item.href}>
            <MyBreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={item.href} current={index === lastIndex}>{item.label}</BreadcrumbLink>
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export default function Recipe() {
  return (
    <MyBreadcrumb
      aria-label='Breadcrumb'
      size='sm'
      home={{ label: 'Home', href: '#home' }}
      items={[
        { label: 'Projects', href: '#projects' },
        { label: 'Spring release', href: '#spring-release' },
        { label: 'Tasks', href: '#tasks' },
      ]}
    />
  );
}
```
<!-- /example -->

## Required Parts

- `Breadcrumb`: the `<nav>` landmark, named with `aria-label`, and the text `size`
- `BreadcrumbList`: the `<ol>` that lays the trail out on one line
- `BreadcrumbItem`: the `<li>` around each link
- `BreadcrumbLink`: a `Link` to a page of the trail, or with `asChild` a router link or a `<button>`

## Optional Parts

- `BreadcrumbSeparator`: an `<li aria-hidden>` with the glyph you pass between two items; it goes directly in `BreadcrumbList`
- `Menu` from `@vega-ui/react` inside a `BreadcrumbItem`, to collapse hidden levels or to switch to a sibling page

## Composition Order

1. `Breadcrumb`
2. `BreadcrumbList`
3. repeated `BreadcrumbItem`, each with one `BreadcrumbLink` or one `Menu` inside
4. `BreadcrumbSeparator` directly in `BreadcrumbList`, between two items

## Variants

- Size: `xs`, `sm`, `md`, `lg` or `xl`, `md` by default; it sets the text size, and a separator glyph sized in `em` follows it
- First level: text, or an icon with its own `aria-label` and a `Tooltip`
- Current page: `current` on `BreadcrumbLink` sets `aria-current='page'` and keeps the link without an underline on hover
- Separator: any glyph you pass, such as a chevron icon or `/`
- Interaction model: `<a href>` by default, a router link or a `<button type='button'>` through `asChild`

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Patterns](./patterns.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- The trail is one line. A long name is shortened with an ellipsis while the short names keep their width; its accessible name stays whole. Repeat the full name of the current page in the page heading.
- A deep trail on a narrow screen: collapse the middle levels into a `Menu`, or show only the link to the parent page. See [Patterns](./patterns.md).
- The current page is usually the last item. Keep it a link with `current`, or leave it out when the page heading already names it.
- In right-to-left text the trail runs from right to left, and a chevron must point left: mirror the icon with `:dir(rtl)`. A `/` needs no mirroring.
- A trail of one item tells nothing: render `Breadcrumb` from the second level down.

## Common Mistakes

- Leaving `Breadcrumb` without `aria-label`, so the landmark has no name.
- Typing the separator as text inside `BreadcrumbLink` or `BreadcrumbItem`: screen readers read it. Use `BreadcrumbSeparator`, which is hidden from them.
- Wrapping `BreadcrumbSeparator` in `BreadcrumbItem`: it already renders its own `<li>`.
- Leaving the icon link of the first level without `aria-label`: the tooltip only describes the link, it does not name it.
- Forgetting `current` on the current page.
- Using breadcrumbs as the only navigation of a flat site, or as steps of a wizard: they show a place in a hierarchy, not a history or a progress.
