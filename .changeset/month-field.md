---
'@vega-ui/react': minor
'@vega-ui/widgets': minor
'@vega-ui/core': patch
---

New `MonthField`, `MonthFieldInput`, `MonthFieldTrigger` and `MonthFieldCalendar`: a month input, the counterpart of a native `<input type="month">`, typed in a `format` of a month and a year such as `MM.yyyy` and picked in a calendar of months. The value is the `YYYY-MM-DD` first day of the month, so it works in any calendar system and with the dates of `Calendar` and `MonthPicker`; any day passed as `value`, `defaultValue`, `min` or `max` stands for its month. A month outside `min` and `max` cannot be picked and makes the typed text invalid. Picking a month writes it into the input, dispatching `input` and `change`, closes the popover and returns the focus to the trigger.

`Calendar` takes `granularity`, typed `CalendarGranularity`: with `'month'` a pick selects a month of `CalendarMonths` instead of a day. The months become the base view instead of the days: they stay mounted in the flow, the previous and next buttons step years, the year view goes back to the months, and the month view button is disabled. `view='day'` is the base view, so a change of `granularity` shows its own base without a change of the view. With `'month'`, `disabledDates` is checked against the first day of each month, as in `MonthPicker`. The `calendar` widget takes the same `granularity` option and exports `baseOf`, `viewOf`, the view it shows, and `focusesOf`, whether a view takes the focus when it shows. The `date-field` widget takes a `type` option for a format without the day: with `'month'` it compares the months of the value, `min` and `max`, reports a month outside them as a month in the Gregorian calendar and by its first day in the others, where two months can start in one Gregorian month, and exports `valueOf`, the first day of the month of the value.

A field whose constraint the browser cannot describe, like a month in Firefox and Safari, which have no month input, is invalid with the message of a format mismatch instead of staying valid.
