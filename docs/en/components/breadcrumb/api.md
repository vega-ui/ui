# Breadcrumb API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — | No | Ref forwarded to the underlying `<nav>` element. |
| `size` | `BreadcrumbSize` | `'md'` | No | Text size of the links and separators inside. |

Also accepts all HTML attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

`Breadcrumb` renders a `<nav>` and takes its attributes. Pass `aria-label` to name the landmark.

## Child Parts

- `BreadcrumbList`: the `<ol>` of the trail.
- `BreadcrumbItem`: one `<li>` around a link or a `Menu`.
- `BreadcrumbLink`: a `Link` to a level, `<a>` by default, or with `asChild` a router link or a `<button>`.
- `BreadcrumbSeparator`: an `<li aria-hidden>` around the glyph between two items, placed directly in `BreadcrumbList`.

### `BreadcrumbList`

<!-- AUTO-GENERATED:PART_API:BreadcrumbList:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLOListElement>` | — | No | Ref forwarded to the underlying `<ol>` element. |

Also accepts all `<ol>` attributes.
<!-- AUTO-GENERATED:PART_API:BreadcrumbList:end -->

### `BreadcrumbItem`

<!-- AUTO-GENERATED:PART_API:BreadcrumbItem:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLLIElement>` | — | No | Ref forwarded to the underlying `<li>` element. |

Also accepts all `<li>` attributes.
<!-- AUTO-GENERATED:PART_API:BreadcrumbItem:end -->

### `BreadcrumbLink`

<!-- AUTO-GENERATED:PART_API:BreadcrumbLink:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `current` | `boolean` | — | No | Marks the link as the current page with `aria-current='page'` and keeps it without an underline on hover. |
| `asChild` | `boolean` | — | No | Renders the link as a child component using a `Slot` (e.g., Radix UI `asChild`). Useful for composing links with routing libraries like Next.js (`<Link>`) or `react-router`. |
| `ref` | `Ref<HTMLAnchorElement>` | — | No | Ref to the underlying anchor (`<a>`) element. Useful for DOM access, focus control, or measurement. |

Also accepts all `<a>` attributes.
<!-- AUTO-GENERATED:PART_API:BreadcrumbLink:end -->

`BreadcrumbLink` is a `Link` with breadcrumb colors, so it takes every prop of `Link`. With `asChild`, its props go to the child, and the child keeps its own behavior: a router link takes the address (`to`), a `<button type='button'>` inside `MenuTrigger asChild` opens the menu.

### `BreadcrumbSeparator`

<!-- AUTO-GENERATED:PART_API:BreadcrumbSeparator:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLLIElement>` | — | No | Ref forwarded to the underlying `<li>` element. |
| `children` | `ReactNode` | — | Yes | The glyph between two items, for example a chevron icon or `/`. |

Also accepts all `<li>` attributes.
<!-- AUTO-GENERATED:PART_API:BreadcrumbSeparator:end -->

`children` is required: pass an icon, such as a chevron sized in `em`, or a character such as `/`.

## Types

- `BreadcrumbProps`
- `BreadcrumbListProps`
- `BreadcrumbItemProps`
- `BreadcrumbLinkProps`
- `BreadcrumbSeparatorProps`
- `BreadcrumbSize`: `'xs' | 'sm' | 'md' | 'lg' | 'xl'`

## State Model

- `Breadcrumb` owns no state. `size` only sets the text size through `data-size`.
- The trail, the addresses and routing are owned by the app.
- `BreadcrumbLink current` sets `aria-current='page'`; nothing else changes until hover.
- A `Menu` of hidden levels keeps its own open state, like any `Menu`.
