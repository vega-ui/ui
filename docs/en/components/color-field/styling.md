# ColorField Styling

## Overview

`ColorField` styling is split across the inherited `TextField` surface, the popover-mounted color parts, and a small local contract on `ColorFieldTrigger`, the same as in `DateField` and `MonthField`.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--button-size` | `ColorFieldTrigger` | Keeps the trigger aligned with the input height. |
| `--button-padding-inline`, `--button-font-size`, `--button-line-height` | `ColorFieldTrigger` | Padding, font size and line height of the field size; the `TextField` root sets them with `--button-size`, and a `size` on the trigger sets its own. |
| `--button-color` | `ColorFieldTrigger` | Trigger icon color. |
| `--button-background-color` | `ColorFieldTrigger` | Trigger background at rest, transparent. |
| `--button-background-color-hover` | `ColorFieldTrigger` | Hover background for the trigger. |
| `--button-color-hover` | `ColorFieldTrigger` | Trigger icon color on hover. |
| `--button-color-active` | `ColorFieldTrigger` | Trigger icon color while pressed. |
| `--button-background-color-active` | `ColorFieldTrigger` | Trigger background while pressed. |

## Part-Level Variables

- `ColorField`: inherits the field visuals from `TextField`.
- `ColorFieldInput`: uses the same field surface and text treatment as other text-entry controls.
- `ColorFieldTrigger`: a transparent secondary `Button` whose local variables reference theme tokens such as `--text-color` and `--fills-quaternary-strong`. Its size follows the `size` of the field through the inherited `--input-*` properties.
- Color parts in the popover follow their own contracts; see [ColorArea Styling](../color-area/styling.md) and [ColorSwatch](../color-swatch/index.md).

## State And Variant Interaction

- `size` on the root sizes the input and the trigger; size the `ColorSwatch` in the trigger with its own `size`, `xs` for a square trigger.
- `disabled` dims both the input and the trigger.
- The error look follows `aria-invalid='true'`, `:user-invalid` or `[data-user-edited]:invalid` on `ColorFieldInput`. In your own CSS, pair `:user-invalid` with `[data-user-edited]:invalid`, as described in [DateField Styling](../date-field/styling.md#state-and-variant-interaction).

## Examples

The content of `ColorFieldTrigger` is its children, so a `ColorSwatch`, an icon or a text fits; with `square` the button keeps its size and states, and the `aria-label` keeps its name. Lay out the popover with your own grid and spacing tokens, as in [Minimal Composition](./index.md#minimal-composition).

## Do Not Override

- Do not force trigger colors that hide focus or invalid states.
- Do not restyle the color parts here; use their own styling contracts.
- Do not replace semantic theme tokens with raw palette values inside field-level overrides.
