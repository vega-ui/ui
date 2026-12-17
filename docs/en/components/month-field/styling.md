# MonthField Styling

## Overview

`MonthField` styling is split across the inherited `TextField` surface, the popover-mounted `Calendar`, and a small local contract on `MonthFieldTrigger`, the same as in `DateField`.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--button-size` | `MonthFieldTrigger` | Keeps the trigger aligned with the input height. |
| `--button-padding-inline`, `--button-font-size`, `--button-line-height` | `MonthFieldTrigger` | Padding, font size and line height of the field size; the `TextField` root sets them with `--button-size`, and a `size` on the trigger sets its own. |
| `--button-color` | `MonthFieldTrigger` | Trigger icon color. |
| `--button-background-color-hover` | `MonthFieldTrigger` | Hover background for the trigger. |
| `--button-color-hover` | `MonthFieldTrigger` | Trigger icon color on hover. |
| `--button-color-active` | `MonthFieldTrigger` | Trigger icon color while pressed. |
| `--button-background-color-active` | `MonthFieldTrigger` | Trigger background while pressed. |

## Part-Level Variables

- `MonthField`: inherits the field visuals from `TextField`.
- `MonthFieldInput`: uses the same field surface and text treatment as other text-entry controls.
- `MonthFieldTrigger`: a transparent secondary `Button` whose local variables reference theme tokens such as `--text-color` and `--fills-quaternary-strong`.
- `MonthFieldCalendar`: follows the `Calendar` and `Popover` styling contracts. In month granularity `CalendarMonths` sits in the flow instead of over the days.

## State And Variant Interaction

- `size` on the root also sizes `MonthFieldCalendar`, on the same scale; `size` on the calendar overrides it.
- `disabled` dims both the input and the trigger.
- The error look follows `aria-invalid='true'`, `:user-invalid` or `[data-user-edited]:invalid` on `MonthFieldInput`. In your own CSS, pair `:user-invalid` with `[data-user-edited]:invalid`, as described in [DateField Styling](../date-field/styling.md#state-and-variant-interaction).

## Examples

The icon of `MonthFieldTrigger` is its children, so any icon fits; with `square` the button keeps its size and states, and the `aria-label` keeps its name. Calendar cells are styled through `Calendar`; see [Calendar Styling](../calendar/styling.md).

## Do Not Override

- Do not force trigger colors that hide focus or invalid states.
- Do not restyle the calendar here; use the `Calendar` or `Popover` contracts for that layer.
- Do not replace semantic theme tokens with raw palette values inside field-level overrides.
