# MonthField API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | No | Controlled month as the `YYYY-MM-DD` string of its first day, `''` while the field has no complete month. Any other day stands for its month. |
| `defaultValue` | `string` | `''` | No | Initial month for uncontrolled usage as the `YYYY-MM-DD` string of any of its days. Defaults to `''`, an empty field. |
| `onChangeValue` | `(value: string) => void` | — | No | Called with the `YYYY-MM-DD` first day of the month when it changes, `''` when the text is emptied or incomplete. |
| `format` | `string` | — | Yes | Format of the typed month, a Unicode date pattern: `MM` is the month, `yyyy` or `yy` the year, and every character other than a Latin letter is shown as is. Examples: "MM.yyyy"; "MM/yy"; "yyyy-MM" |
| `min` | `string` | — | No | Earliest allowed month as a `YYYY-MM-DD` string of any of its days. Earlier months cannot be picked in the calendar and make a typed value invalid, like a native input. |
| `max` | `string` | — | No | Latest allowed month as a `YYYY-MM-DD` string of any of its days. Later months cannot be picked in the calendar and make a typed value invalid, like a native input. |
| `disabled` | `boolean` | — | No | Disables the field like a native `disabled` input: the input and the trigger are disabled, and the month is not submitted. |
| `readOnly` | `boolean` | — | No | Makes the field read-only like a native `readonly` input: the input is `readonly`, the calendar still opens to show the month, and picking a month does not change it. The month is still submitted. |
| `today` | `string` | — | No | Today as a `YYYY-MM-DD` string, passed to `MonthFieldCalendar` and used to read a two-digit year (`yy`) of `format`: within 80 years before and 19 years after the year of today. Defaults to the date of the device, read after hydration and followed when the day or the time zone changes. |
| `calendar` | `CalendarSystem` | `gregorianCalendar` | No | Calendar system the month is typed and picked in. The value stays the `YYYY-MM-DD` first day of the month of that system. Defaults to the Gregorian calendar. |
| `locale` | `string` | `"en-US"` | No | BCP 47 locale of the calendar popup (month names), e.g. `de-DE`. The typed format still comes from `format`. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to wrapper element Useful for programmatic control, focus, or integration. |
| `size` | `TextFieldSize` | `'md'` | No | Visual size of the text field. Affects padding, font size, and overall height. 'sm': Compact input; 'md': Default; 'lg': Spacious layout |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `MonthFieldInput`: typed entry surface.
- `MonthFieldTrigger`: optional calendar trigger button.
- `MonthFieldCalendar`: `Calendar` of months that stays synchronized with the field value.

### `MonthFieldInput`

<!-- AUTO-GENERATED:PART_API:MonthFieldInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref forwarded to the underlying native `<input>` element. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:MonthFieldInput:end -->

### `MonthFieldCalendar`

<!-- AUTO-GENERATED:PART_API:MonthFieldCalendar:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `CalendarSize` | `the size of the field` | No | Size of the buttons and cells of the calendar. |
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
| `defaultView` | `CalendarView` | `'day'` | No | Initial view for uncontrolled usage. |
| `onChangeView` | `(view: CalendarView) => void` | — | No | Fires when the visible view changes. |
| `onChangeValue` | `(value: CalendarValue<SelectionMode>) => void` | — | No | Fires when the user changes the selection. The value is shaped by the `selection` mode. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:MonthFieldCalendar:end -->

### `MonthFieldTrigger`

<!-- AUTO-GENERATED:PART_API:MonthFieldTrigger:start -->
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
<!-- AUTO-GENERATED:PART_API:MonthFieldTrigger:end -->

## Types

- `MonthFieldProps`
- `MonthFieldInputProps`
- `MonthFieldTriggerProps`
- `MonthFieldCalendarProps`

## State Model

- The root owns the month shared by the input and the calendar. `value`, `defaultValue` and `onChangeValue` use the ISO `YYYY-MM-DD` first day of the month; any other day passed in stands for its month, so `value='2026-11-20'` shows `11.2026`. A native `<input type="month">` uses `YYYY-MM` instead; the first day keeps the value a plain date in every calendar system.
- `format` holds a month segment (`MM`) and a year segment (`yyyy` or `yy`) in any order, with any text between them, like `MM.yyyy` or `yyyy-MM`. `MonthFieldInput` shows the month in it and still fires its own `onChange` and `onInput`. While the text is empty or incomplete the value is `''` and the calendar shows no selection.
- Picking a month in `MonthFieldCalendar` writes it into the input with `input` and `change` events, closes the popover and returns the focus to the trigger. Stepping years and opening the years view only move the focus.
- `min` and `max` disable the months outside them in the calendar and make a typed month outside them invalid; the text stays as typed.
- `readOnly` and `disabled` on the root are mirrored to the input like the native attributes: a read-only field still opens the calendar to show its month, but a pick does not change it; a disabled field is not submitted.
- `MonthFieldInput` submits the shown text under its `name`; to submit the ISO first day, keep it from `onChangeValue` and render a hidden input of your own.
- A two-digit year (`yy`) is read within 80 years before and 19 years after the year of `today`, like CLDR and ICU.
- The field marks an edit of the user as `DateField` does: leaving the input after changing its text fires `change` and sets `data-user-edited`, and a form reset restores `defaultValue` unless the field is controlled.
