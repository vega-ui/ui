# Accordion API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `className` | `string` | — | No | Optional custom CSS class to apply to the accordion wrapper. Useful for styling overrides or scoped custom styling. |
| `size` | `AccordionSize` | `'md'` | No | Defines the size of the accordion. Affects padding and font size. |
| `children` | `ReactElement<AccordionItemProps> \| ReactElement<AccordionItemProps>[]` | — | No | Accordion items to render. Should be one or more `<AccordionItem>` components. Accepts a single element or an array of elements. |
| `expanded` | `string[]` | — | No | Values of the expanded items (controlled). |
| `defaultExpanded` | `string[]` | `[]` | No | Values of the items expanded on mount (uncontrolled). |
| `onChangeExpanded` | `(expanded: string[]) => void` | — | No | Callback fired with the values of the expanded items when an item opens or closes. |
| `multiple` | `boolean` | `false` | No | Allows multiple accordion items to be open at the same time. If `false`, only one item can be open at once (classic accordion behavior). |

Also accepts all `<ul>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `AccordionItem`: one expandable item with a stable `value`.
- `AccordionHeader`: semantic header wrapper for each item.
- `AccordionTrigger`: toggle button for the item.
- `AccordionContent`: expandable content region.
- `AccordionIcon`: optional state indicator that shows the icon passed as its children.

### `AccordionItem`

<!-- AUTO-GENERATED:PART_API:AccordionItem:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | Yes | Unique identifier for this accordion item. Used for managing open state within the accordion group. |
| `size` | `AccordionSize` | — | No | Controls the size of the trigger and affects typography and spacing. Falls back to context value if not provided. |

Also accepts all `<li>` attributes.
<!-- AUTO-GENERATED:PART_API:AccordionItem:end -->

### `AccordionTrigger`

<!-- AUTO-GENERATED:PART_API:AccordionTrigger:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | No | If true, renders the trigger as a child component using `Slot` (e.g. `<a>` or `<div>`). This allows custom semantics or styling while preserving collapsible behavior. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the native trigger element (typically a button). |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:AccordionTrigger:end -->

### `AccordionContent`

<!-- AUTO-GENERATED:PART_API:AccordionContent:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the root content div element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:AccordionContent:end -->

### `AccordionHeader`

<!-- AUTO-GENERATED:PART_API:AccordionHeader:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `as` | `HeadingAs` | — | No | The HTML heading tag to render (e.g., 'h1', 'h2'). Defines semantic structure and accessibility level. |
| `size` | `HeadingSize` | — | No | Visual size of the heading, independent of the `as` tag. Typically mapped to a design system's type scale. Accepts values from 1 (smallest) to 11 (largest). |
| `fontWeight` | `400 \| 500 \| 600 \| 700 \| 900` | — | No | Font weight of the heading text. 400: Regular; 500: Medium; 600: Semi-bold; 700: Bold; 900: Extra bold |
| `ref` | `Ref<HTMLHeadingElement>` | — | No | Ref to the native HTML heading element. Useful for DOM access or focus management. |

Also accepts all `<h1>–<h6>` attributes.
<!-- AUTO-GENERATED:PART_API:AccordionHeader:end -->

### `AccordionIcon`

<!-- AUTO-GENERATED:PART_API:AccordionIcon:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `IconSize` | — | No | Predefined size token for the icon. Can be overridden by explicit width and height. |
| `ref` | `Ref<SVGSVGElement>` | — | No | Ref to the SVG element |
| `strokeWidth` | `number` | — | No | Stroke thickness for SVG lines and shapes (in px or pt). |
| `children` | `ReactNode` | — | Yes | Icon content. Accepts: icons from `@vega-ui/icons`; custom inline SVG; third-party icon components (e.g. Lucide, Tabler) |

Also accepts all HTML attributes.
<!-- AUTO-GENERATED:PART_API:AccordionIcon:end -->

## Types

- `AccordionProps`
- `AccordionItemProps`
- `AccordionHeaderProps`
- `AccordionTriggerProps`
- `AccordionContentProps`
- `AccordionIconProps`

## State Model

- `Accordion` can be uncontrolled through `defaultExpanded` or [controlled](../../glossary.md#controlled) through `expanded` and `onChangeExpanded`, which hold the `value`s of the open items. An item has no state of its own: it is open while its `value` is in that list.
- `multiple={false}` behaves like a classic accordion where opening one item closes the others. Like `<details>` elements sharing a `name`, given two or more values it shows only the first of their items in document order open; `onChangeExpanded` is not called for that, and a controlled `expanded` keeps the values as passed.
- `multiple={true}` allows the root to behave like a grouped disclosure surface.
- `aria-expanded` on the trigger and `data-open` on the content follow what is shown; `AccordionIcon` turns while its trigger has `aria-expanded="true"`. Collapsed content has `hidden="until-found"`; when find in page reveals it, the item opens without animation and `onChangeExpanded` is called, and the item stays open even if a controlled parent keeps its `expanded`, until the parent passes a new one.
- The trigger runs your `onClick` first: `event.preventDefault()` in it keeps the item as it is.
- `useAccordionContext` returns `{ expanded, multiple, size, changeExpanded }`, with `expanded` the values of the open items, controlled or not, and `useAccordionItemContext` returns `{ value, open, size, changeOpen }` of its item, for advanced wrappers and custom compositions. `changeExpanded(expanded)` works like the parent changing a controlled `expanded`: an uncontrolled accordion opens and closes the items and calls `onChangeExpanded`; a controlled one only calls `onChangeExpanded`, and the parent decides. `changeOpen(open)` of an item does the same for its item. Like a native property setter, they fire no DOM events.
