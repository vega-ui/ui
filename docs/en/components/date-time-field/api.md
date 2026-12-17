# DateTimeField API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | No | Controlled date and time as a `YYYY-MM-DDTHH:mm` string (with `:ss` when the format has seconds), `''` while the field has no complete value. |
| `defaultValue` | `string` | `''` | No | Initial date and time for uncontrolled usage, like `value`. Defaults to `''`, an empty field. |
| `onChangeValue` | `(value: string) => void` | — | No | Called with the date and time when they change, `''` when the text is emptied or incomplete. |
| `format` | `string` | — | Yes | Format of the typed date and time, a Unicode date pattern: `dd` is the day, `MM` the month, `yyyy` or `yy` the year, `HH` the hours, `mm` the minutes and `ss` the seconds, and every character other than a Latin letter is shown as is. The seconds are typed and turned on the wheels only when the format has `ss`. Examples: "dd.MM.yyyy, HH:mm"; "MM/dd/yyyy HH:mm:ss"; "yyyy-MM-dd HH:mm" |
| `step` | `number \| 'any'` | — | No | Step of the date and time in seconds, counted from `min` (from 1970-01-01T00:00 without it), like the `step` of a native `datetime-local` input: a value off the step makes the input invalid (`stepMismatch`). ArrowUp / ArrowDown move the time segment under the caret to its next value on the step, wrapping around its range: the minutes by `step / 60` when that divides an hour (900 by 15), the hours by `step / 3600` when that divides a day (7200 by 2), the seconds by `step` when it divides a minute (30); a segment the step passes only in whole larger units stays put (60 keeps the seconds), and any other step (90) moves by one. The wheels offer the same values. A step past `min` or `max` stops at the bound. `'any'` takes every second, and a step that is not positive works as the default. The seconds are typed only with a `format` that has `ss`; without it they stay `00`, so a step that is not a whole number of minutes makes some values invalid. Defaults to `60`, or to `1` with a `format` that has `ss`: a native input shows the seconds when its step is below a minute. |
| `min` | `string` | — | No | Minimum allowed date–time as a `YYYY-MM-DDTHH:mm[:ss]` string. Dates earlier than this value cannot be selected in the calendar and make a typed value invalid, like a native input. |
| `max` | `string` | — | No | Maximum allowed date–time as a `YYYY-MM-DDTHH:mm[:ss]` string. Dates later than this value cannot be selected in the calendar and make a typed value invalid, like a native input. |
| `disabledDates` | `CalendarDatesDisabled` | — | No | Rules for disabling specific dates in the calendar. Can be used to block ranges, weekdays, or custom conditions. |
| `disabled` | `boolean` | — | No | Disables the field like a native `disabled` input: the input, the trigger and the time wheels are disabled, and the value is not submitted. |
| `readOnly` | `boolean` | — | No | Makes the field read-only like a native `readonly` input: the input is `readonly`, the calendar and the time wheels still open to show the timestamp, and picking a day or turning a wheel does not change it. The value is still submitted. |
| `today` | `string` | — | No | Today as a `YYYY-MM-DD` string, passed to `DateTimeFieldCalendar` and used to read a two-digit year (`yy`) of `format`: within 80 years before and 19 years after the year of today. Defaults to the date of the device, read after hydration and followed when the day or the time zone changes. |
| `calendar` | `CalendarSystem` | `gregorianCalendar` | No | Calendar system the date is typed and picked in. The value stays a `YYYY-MM-DDTHH:mm[:ss]` string. Defaults to the Gregorian calendar. |
| `locale` | `string` | `"en-US"` | No | BCP 47 locale of the calendar popup (month and day names, first day of the week), e.g. `de-DE`. The typed format still comes from `format`. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to wrapper element Useful for programmatic control, focus, or integration. |
| `size` | `TextFieldSize` | `'md'` | No | Visual size of the text field. Affects padding, font size, and overall height. 'sm': Compact input; 'md': Default; 'lg': Spacious layout |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `DateTimeFieldInput`: typed timestamp entry surface.
- `DateTimeFieldTrigger`: optional calendar trigger button.
- `DateTimeFieldCalendar`: calendar content synchronized with the field value.
- `DateTimeFieldColumn`: a wheel of one part of the time, chosen by `unit`.
- `DateTimeFieldTime`: the time of the field as text, for the button that opens the wheels.

### `DateTimeFieldInput`

<!-- AUTO-GENERATED:PART_API:DateTimeFieldInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref forwarded to the underlying native `<input>` element. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:DateTimeFieldInput:end -->

### `DateTimeFieldCalendar`

<!-- AUTO-GENERATED:PART_API:DateTimeFieldCalendar:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `CalendarSize` | `the size of the field` | No | Size of the buttons, cells and weekday names of the calendar. |
| `defaultValue` | `string` | — | No | Uncontrolled initial selection value, shaped by the `selection` mode. |
| `autoFocus` | `boolean` | — | No | Moves the focus into the calendar when it mounts, onto the tab stop of the shown view: the focused day, otherwise the selected day or today, otherwise the first available day. |
| `max` | `string` | — | No | Latest selectable date as a `YYYY-MM-DD` string. Months and years beyond this date become unavailable. Day, Month, and Year pickers use this to disable or clamp navigation. |
| `min` | `string` | — | No | Earliest selectable date as a `YYYY-MM-DD` string. Months and years before this date become unavailable. All pickers respect this constraint when computing active ranges. |
| `value` | `string` | — | No | Controlled selection value, shaped by the `selection` mode. Malformed or non-existent dates are treated as unselected. |
| `view` | `CalendarView` | — | No | Controlled visible view: 'day' — the base view: the days of the visible month (`CalendarDays`),. or the months of the visible year with `granularity="month"` 'month' — the months of the visible year (`CalendarMonths`); 'year' — pages of years (`CalendarYears`) |
| `disabled` | `boolean` | — | No | Disables the whole calendar: no date can be selected and navigation is off. |
| `readOnly` | `boolean` | — | No | Makes the selection read-only like a native `readonly` input: the day grid gets `aria-readonly="true"`, navigation still works, and picking a day neither changes the selection nor calls `onChangeValue`. |
| `disabledDates` | `CalendarDatesDisabled` | — | No | Dates that cannot be selected, as `YYYY-MM-DD` strings: a single date; an array of dates; a predicate `(date: string) => boolean` |
| `focusedDate` | `string` | — | No | Controlled focused day as a `YYYY-MM-DD` string. The calendar shows its month, and the day is the tab stop of the day grid when it can be focused. |
| `defaultFocusedDate` | `string` | — | No | Initial focused day for uncontrolled usage. Default: the selected day, otherwise `today` clamped to `min` and `max` |
| `onChangeFocusedDate` | `(date: string) => void` | — | No | Fires with the newly focused day as a `YYYY-MM-DD` string when the focus moves, also to another month (with the keyboard, the previous and next buttons, swiping, or the month and year views). This event represents navigation, not selection. |
| `today` | `string` | — | No | Today as a `YYYY-MM-DD` string: the day marked with `aria-current="date"`. Defaults to the date of the device, read after hydration, so the server and the client render the same markup. Pass it when the server must render the month of today, or to use the time zone of the user. Without it, today follows the device when the day or the time zone changes. |
| `calendar` | `CalendarSystem` | — | No | Calendar system the calendar is shown in. Values stay `YYYY-MM-DD` days. Defaults to the Gregorian calendar. |
| `locale` | `string` | `"en-US"` | No | BCP 47 locale of month and day names and of the first day of the week, e.g. `de-DE`. Applies to all parts of the calendar and sets `lang` on the root. |
| `variant` | `CalendarVariant` | `"secondary"` | No | Visual variant of the buttons and cells of the calendar. |
| `selection` | `"single"` | `'single'` | No | Selection mode. Determines the structure of `value`, all dates are `YYYY-MM-DD` strings: 'single' — a string, `''` when nothing is selected; 'multiple' — an array of strings; 'range' — a `[start, end]` tuple with `start` not after `end`, `''` marks an unset bound |
| `granularity` | `CalendarGranularity` | `'day'` | No | What a pick selects: 'day' — a day of `CalendarDays`; the month and year views only navigate; 'week' — a week of `CalendarDays`, as the `YYYY-MM-DD` of its first day,. which follows `locale`; picking any day selects its whole week, and `disabledDates` is checked against the first day of each week 'month' — a month of `CalendarMonths`, as the `YYYY-MM-DD` of its first. day; the months are the base view instead of the days, the previous and next buttons step years, and the year view goes back to the months; `disabledDates` is checked against the first day of each month |
| `defaultView` | `CalendarView` | `'day'` | No | Initial view for uncontrolled usage. |
| `onChangeView` | `(view: CalendarView) => void` | — | No | Fires when the visible view changes. |
| `onChangeValue` | `(value: CalendarValue<SelectionMode>) => void` | — | No | Fires when the user changes the selection. The value is shaped by the `selection` mode. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DateTimeFieldCalendar:end -->

### `DateTimeFieldTrigger`

<!-- AUTO-GENERATED:PART_API:DateTimeFieldTrigger:start -->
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
<!-- AUTO-GENERATED:PART_API:DateTimeFieldTrigger:end -->

### `DateTimeFieldColumn`

<!-- AUTO-GENERATED:PART_API:DateTimeFieldColumn:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `unit` | `TimeFieldUnit` | — | Yes | Part of the time the column turns: the hours, the minutes or the seconds, offering the values `step` reaches from `min` like the arrows. The seconds go with a `format` that has `ss`. |
| `children` | `ReactNode` | — | Yes | Template of an option, rendered once for every option of the column. Read the option with `useTimeFieldOptionContext()`; usually `<TimeFieldOption><WheelPickerFace /></TimeFieldOption>`. |
| `loop` | `boolean` | `true` | No | If true, the column goes on past its last option to the first one and back, like a dial. |
| `autoFocus` | `boolean` | — | No | If true, the column takes the focus once it mounts, like a native control with `autofocus`, for example as the first column in a popover. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the spinbutton element. |
| `disabled` | `boolean` | `false` | No | If true, the column does not turn and leaves the Tab order. |
| `readOnly` | `boolean` | `false` | No | If true, the column stays focusable but does not turn. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DateTimeFieldColumn:end -->

### `DateTimeFieldTime`

<!-- AUTO-GENERATED:PART_API:DateTimeFieldTime:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | `string` | — | No | Text shown while the field has no complete date and time, for example `--:--`. |
<!-- AUTO-GENERATED:PART_API:DateTimeFieldTime:end -->

## Types

- `DateTimeFieldProps`
- `DateTimeFieldInputProps`
- `DateTimeFieldTriggerProps`
- `DateTimeFieldCalendarProps`
- `DateTimeFieldColumnProps`
- `DateTimeFieldTimeProps`

## State Model

- The root owns one combined timestamp model.
- A separator typed or pasted after a one-digit segment completes it with a leading zero, as in a native date input: `1.2.2026, 9:05` becomes `01.02.2026, 09:05`.
- One `format` holds the date, the time and the text between them, like `dd.MM.yyyy, HH:mm`; the seconds are typed only when it has `ss`. `step` is in seconds, 60 by default (1 when the format has `ss`), like the `step` of a native `datetime-local` input, counted from `min` (from 1970-01-01T00:00 without it): a complete value off the step stays as typed and makes the input invalid with the step message of the browser (`stepMismatch`), and the arrows and the wheels move only to values on the step. With `ss` the default step of 1 takes every second, as a native input shows the seconds when its step is below a minute; without `ss` the seconds stay `00`, so a step that is not a whole number of minutes makes some values invalid.
- Partial values are common during editing and should not be treated as valid final timestamps too early.
- The root takes `value`, `defaultValue` and `onChangeValue` as a `YYYY-MM-DDTHH:mm` timestamp (with `:ss` when the format has seconds), like a native `datetime-local` input; `DateTimeFieldInput` shows it in the format and still fires its own `onChange` and `onInput`. While the text is empty or incomplete the value is `''` and the calendar shows no selection. A form reset restores `defaultValue` unless the field is controlled.
- The browser does not count a text written by the field as an edit of the user, so the field reports the edit itself: when the user leaves `DateTimeFieldInput` after changing its text, the input fires a native `change` event and gets `data-user-edited`. A day picked in the calendar fires `change` at once and is not reported again on leaving. A value set through `value` does not mark the field, and a form reset removes the attribute.
- When `min` or `max` change, the text and the value stay as they are and only the validity changes, without `input` or `onChangeValue`.
- Timezone normalization still belongs to the consumer.
- `DateTimeFieldInput` submits the shown text under its `name`, like a native text input; to submit the `YYYY-MM-DDTHH:mm[:ss]` value, keep it from `onChangeValue` and render a hidden input of your own. A date without a complete time, an out-of-range value, or an unavailable day makes the input invalid through `setCustomValidity`, see [Accessibility](./accessibility.md#form-semantics).
- `readOnly` and `disabled` on the root are mirrored to the input like the native attributes: a read-only field still opens the calendar to show its value but picking does not change it; a disabled field is not submitted.
- A two-digit year (`yy` in `format`) is read within 80 years before and 19 years after the year of `today`, like CLDR and ICU: with today in 2026, `45` is 2045 and `46` is 1946. Years outside this window are shown with two digits but cannot be typed back.
- `today` (default: the date of the device, read after hydration) is passed to the calendar, which opens on the value, otherwise on today clamped to `min` and `max`.
- `DateTimeFieldTrigger` runs your `onClick` first: `event.preventDefault()` in it keeps the popup closed, like on a native `popovertarget` button.
