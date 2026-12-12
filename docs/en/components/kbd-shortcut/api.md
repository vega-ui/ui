# KbdShortcut API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — | No | Ref forwarded to the native `<kbd>` HTML element. |
| `textStyle` | `TextStyle` | — | No | Text style from the theme: font size, line height, weight and letter spacing. Without it, the text inherits them from its parent. |
| `asChild` | `boolean` | — | No | If true, renders the text as a child component using `Slot`. Useful for compatibility with native elements or other components. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- None. Put one [Kbd](../kbd/api.md) per key inside.

## Types

- `KbdShortcutProps`

## State Model

- `KbdShortcut` has no state and does not listen to the keyboard.
- Its `size` applies to the `Kbd` inside it.
