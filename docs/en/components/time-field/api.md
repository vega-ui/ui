# TimeField API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | No | Controlled time as a `HH:mm` string (`HH:mm:ss` when the format has seconds), `''` while the field has no complete value. |
| `defaultValue` | `string` | `''` | No | Initial time for uncontrolled usage, like `value`. Defaults to `''`, an empty field. |
| `onChangeValue` | `(value: string) => void` | — | No | Called with the time when it changes, `''` when the text is emptied or incomplete. |
| `format` | `'HH:mm' \| 'HH:mm:ss'` | `'HH:mm'` | No | Time format used for input masking and parsing, in the notation of Unicode date patterns like `DateTimeField.format`. Examples: "HH:mm" — hours and minutes. "HH:mm:ss" — hours, minutes, and seconds. |
| `min` | `string` | — | No | Earliest allowed time as a `HH:mm` or `HH:mm:ss` string. Like a native `<input type="time">`, an earlier time makes the input invalid. |
| `max` | `string` | — | No | Latest allowed time as a `HH:mm` or `HH:mm:ss` string. Like a native `<input type="time">`, a later time makes the input invalid. |
| `step` | `number \| 'any'` | — | No | Step of the time in seconds, counted from `min` (from midnight without it), like the `step` of a native `<input type="time">`: a time off the step makes the input invalid (`stepMismatch`). ArrowUp / ArrowDown move the segment under the caret to its next value on the step, wrapping around its range: the minutes by `step / 60` when that divides an hour (900 by 15), the hours by `step / 3600` when that divides a day (7200 by 2), the seconds by `step` when it divides a minute (30); a segment the step passes only in whole larger units stays put (60 keeps the seconds), and any other step (90) moves by one. The wheels offer the same values. A step past `min` or `max` stops at the bound. `'any'` takes every second, and a step that is not positive works as the default. The seconds are typed only with `format="HH:mm:ss"`; with `HH:mm` they stay `00`, so a step that is not a whole number of minutes makes some times invalid. Defaults to `60`, or to `1` with `format="HH:mm:ss"`: a native input shows the seconds when its step is below a minute. |
| `disabled` | `boolean` | — | No | Disables the field like a native `disabled` input: the input, the trigger and the wheels are disabled, and the time is not submitted. |
| `readOnly` | `boolean` | — | No | Makes the field read-only like a native `readonly` input: the input is `readonly`, the wheels still open to show the time, and turning them does not change it. The time is still submitted. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to wrapper element Useful for programmatic control, focus, or integration. |
| `size` | `TextFieldSize` | — | No | Visual size of the text field. Affects padding, font size, and overall height. 'sm': Compact input; 'md': Default; 'lg': Spacious layout |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `TimeFieldInput`: masked input bound to the root time context.

### `TimeFieldInput`

<!-- AUTO-GENERATED:PART_API:TimeFieldInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref forwarded to the underlying native `<input>` element. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:TimeFieldInput:end -->

### `TimeFieldTrigger`

<!-- AUTO-GENERATED:PART_API:TimeFieldTrigger:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | No | When true, renders the button as a child component using `Slot` (e.g., from Radix UI). Enables polymorphic rendering — useful for making the button act as a link or custom tag. |
| `size` | `ButtonSize` | — | No | Defines the size of the button. Affects padding, font size, and overall dimensions. Without it the button follows the size of the group around it, `'md'` outside one. |
| `variant` | `ButtonBaseVariant` | — | No | Defines the visual style of the button, affecting color schemes and emphasis. Without it the button follows the variant of the group around it, `'primary'` outside one. |
| `appearance` | `ButtonBaseAppearance` | — | No | Adjusts the button's structural appearance (background, border, etc.). |
| `disabled` | `boolean` | — | No | Disables the button when true. Prevents user interaction and applies a visually disabled state. With `asChild` it is set on the child, like any other prop; a link has no `disabled`, so give it `aria-disabled` and no `href` instead. |
| `className` | `string` | — | No | Optional custom CSS class for the button element. Useful for design system overrides or scoped styles. |
| `children` | `ReactNode` | — | No | Content of the button — text, icon, or any React node. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the native `<button>` element. Allows direct DOM access for focus management or measuring. |
| `square` | `false` | — | No | Makes the button a square as wide as it is high, for a single icon. Name it with `aria-label` or `aria-labelledby`. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:TimeFieldTrigger:end -->

### `TimeFieldColumn`

<!-- AUTO-GENERATED:PART_API:TimeFieldColumn:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `unit` | `TimeFieldUnit` | — | Yes | Part of the time the column turns: the hours, the minutes or the seconds, offering the values `step` reaches from `min` like the arrows. The seconds go with `format="HH:mm:ss"`. |
| `children` | `ReactNode` | — | Yes | Template of an option, rendered once for every option of the column. Read the option with `useTimeFieldOptionContext()`; usually `<TimeFieldOption><WheelPickerFace /></TimeFieldOption>`. |
| `loop` | `boolean` | `true` | No | If true, the column goes on past its last option to the first one and back, like a dial. |
| `autoFocus` | `boolean` | — | No | If true, the column takes the focus once it mounts, like a native control with `autofocus`, for example as the first column in a popover. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the spinbutton element. |
| `disabled` | `boolean` | `false` | No | If true, the column does not turn and leaves the Tab order. |
| `readOnly` | `boolean` | `false` | No | If true, the column stays focusable but does not turn. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:TimeFieldColumn:end -->

### `TimeFieldOption`

<!-- AUTO-GENERATED:PART_API:TimeFieldOption:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the row element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:TimeFieldOption:end -->

## Types

- `TimeFieldProps`
- `TimeFieldInputProps`

## State Model

- The root takes `value`, `defaultValue` and `onChangeValue` as a `HH:mm` time (`HH:mm:ss` when the format has seconds), like a native `<input type="time">`; `TimeFieldInput` shows it in the format and still fires its own `onChange` and `onInput`. While the text is empty or incomplete the value is `''`. A form reset restores `defaultValue` unless the field is controlled.
- A separator typed or pasted after a one-digit segment completes it with a leading zero, as in a native time input: `9:30` becomes `09:30`.
- The browser does not count a text written by the field as an edit of the user, so the field reports the edit itself: when the user leaves `TimeFieldInput` after changing its text, the input fires a native `change` event and gets `data-user-edited`. A value set through `value` does not mark the field, and a form reset removes the attribute.
- A complete time outside `min` or `max` stays as typed and makes the input invalid, like a native `<input type="time">`. When `min` or `max` change, the text and the value stay as they are and only the validity changes, without `input` or `onChangeValue`.
- `step` is in seconds, 60 by default (1 with `format="HH:mm:ss"`), like the `step` of a native `<input type="time">`, counted from `min` (from midnight without it). A complete time off the step stays as typed and makes the input invalid with the step message of the browser (`stepMismatch`); ArrowUp / ArrowDown and the wheels move only to times on the step. The seconds are typed only with `format="HH:mm:ss"`, and the default step of 1 then takes every second: a native input shows the seconds when its step is below a minute. With `HH:mm` the seconds stay `00`, so a step that is not a whole number of minutes, like `90`, makes every other minute invalid.
