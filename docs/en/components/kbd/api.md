# Kbd API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `TextSize` | — | No | Defines the font size of the key. Inherits from the typography system’s `TextSize` type. |
| `ref` | `Ref<HTMLElement>` | — | No | Ref forwarded to the native `<kbd>` HTML element. |
| `asChild` | `boolean` | — | No | If true, renders the text as a child component using `Slot`. Useful for compatibility with native elements or other components. |
| `fontWeight` | `400 \| 500 \| 600 \| 700 \| 900` | — | No | Font weight applied to the text. Common values: 400: Regular; 500: Medium; 600: Semi-bold; 700: Bold; 900: Extra bold |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- None. `Kbd` is a single exported primitive. Keys pressed together go in [KbdShortcut](../kbd-shortcut/).

## Types

- `KbdProps`

## State Model

- `Kbd` has no state and does not listen to the keyboard.
