---
"@vega-ui/utils": minor
"@vega-ui/react": major
---

ISO string dates in `Calendar` and date fields, like native date inputs; `Calendar` follows the WAI-ARIA date picker pattern

`Calendar`:
- `value` / `defaultValue` are ISO strings: `'YYYY-MM-DD'` (single, `''` is empty), `[start, end]` (range, `''` is an unset bound), `string[]` (multiple)
- `onChange` → `onChangeValue`
- `from` / `to` → `min` / `max` (`'YYYY-MM-DD'`)
- `disabled` is now a boolean that disables the whole calendar; disabled dates moved to `disabledDates` (`string | string[] | (date: string) => boolean`)
- `date` / `defaultDate` / `onChangeDate` and `activeDay` / `defaultActiveDay` / `onChangeActiveDay` → `focusedDate` / `defaultFocusedDate` / `onChangeFocusedDate`: the focused day as a `'YYYY-MM-DD'` string; the calendar shows its month, and it is the tab stop of the day grid when it can be focused. `onChangeFocusedDate` reports the newly focused day whenever the focus moves, also to another month
- the focused day defaults to the selected date
- navigating to another month or year moves focus to the same day there, clamped to the month length, or to the nearest available day of that month when that day is unavailable
- `referenceDate` removed from the public API
- an empty controlled value (`''`) now clears the selection
- new type export: `CalendarValue`

`DateField`, `DateTimeField`, `DateRangeField`:
- `min` / `max` are ISO strings instead of `Date` (`'YYYY-MM-DD'`; `'YYYY-MM-DDTHH:mm[:ss]'` for `DateTimeField`)
- `disabledDates` takes ISO strings
- like the WAI-ARIA date picker pattern, navigating the calendar only moves focus — the field value changes only when a day is picked, and Escape closes the calendar without changing it

Fixes:
- `Calendar`: after picking a month in the month view, WebKit no longer jumps back to the previous month
- `Calendar`: fast scrolling no longer skips months in `onChangeFocusedDate`, the header and keyboard focus
- `IndexedSnapScroller`: with fractional item widths, scrolling no longer gets stuck on the last item of the window
- `DateRangeFieldCalendar`: removed a leftover `console.log`

- `@vega-ui/utils`: new `formatISODate`, `parseISODate`, `parseISODateTime`, `sanitizeISODates`

Breaking: the `Calendar` props above and the `min` / `max` / `disabledDates` types of the date fields change.
