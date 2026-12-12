# Alert API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `AlertVariant` | `'info'` | No | Visual style of the alert. Determines background color, border, and icon style. 'success': Indicates a positive or successful action; 'error': Indicates an error or failure; 'warning': Indicates a caution or risk; 'info': Neutral informational message |
| `appearance` | `AlertAppearance` | `'fill'` | No | Visual appearance of the badge. Defines how the badge is styled (background, border, etc.). |
| `textStyle` | `TextStyle` | `'label-lg'` | No | Text style from the theme for the content of the alert: font size, line height, weight and letter spacing. `AlertIcon` takes its size from it and sits in the middle of its first line, so set the style of the first line, usually the title. |

Also accepts `ref` and all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `AlertIcon`: the icon of the message, passed as children, in the color of the alert, sized from its text and in the middle of the first line.
- `AlertContent`: the column with the title and the message.

### `AlertIcon`

<!-- AUTO-GENERATED:PART_API:AlertIcon:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `IconSize` | — | No | Predefined size token for the icon. Can be overridden by explicit width and height. |
| `ref` | `Ref<SVGSVGElement>` | — | No | Ref to the SVG element |
| `strokeWidth` | `number` | — | No | Stroke thickness for SVG lines and shapes (in px or pt). |
| `children` | `ReactNode` | — | Yes | Icon content. Accepts: icons from `@vega-ui/icons`; custom inline SVG; third-party icon components (e.g. Lucide, Tabler) |

Also accepts all HTML attributes.
<!-- AUTO-GENERATED:PART_API:AlertIcon:end -->

### `AlertContent`

<!-- AUTO-GENERATED:PART_API:AlertContent:start -->
Also accepts `ref` and all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:AlertContent:end -->

## Types

- `AlertProps`

## State Model

- `Alert` is stateless from the component API perspective.
- Consumer state usually decides whether the alert is rendered, dismissed, or replaced.
