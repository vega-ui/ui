# KbdShortcut API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `TextSize` | — | No | Defines the font size of the shortcut and of the keys inside it. Inherits from the typography system’s `TextSize` type. |
| `ref` | `Ref<HTMLElement>` | — | No | Ref forwarded to the native `<kbd>` HTML element. |
| `asChild` | `boolean` | — | No | If true, renders the text as a child component using `Slot`. Useful for compatibility with native elements or other components. |
| `fontWeight` | `400 \| 500 \| 600 \| 700 \| 900` | — | No | Font weight applied to the text. Common values: 400: Regular; 500: Medium; 600: Semi-bold; 700: Bold; 900: Extra bold |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- None. Put one [Kbd](../kbd/api.md) per key inside.

## Types

- `KbdShortcutProps`

## State Model

- `KbdShortcut` has no state and does not listen to the keyboard.
- Its `size` applies to the `Kbd` inside it.
