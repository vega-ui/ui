---
'@vega-ui/react': minor
'@vega-ui/widgets': minor
'@vega-ui/core': minor
'@vega-ui/i18n': minor
---

`Calendar` takes `granularity='week'` and `DayPicker` takes `granularity`, `'day'` or `'week'`: with `'week'` a pick selects the row of the picked day. The value is the `YYYY-MM-DD` first day of the week, which follows `locale`; all days of the week are selected and marked with `data-range`, `disabledDates` is checked against the first day of each week, and the weeks that hold `min` and `max` can be picked whole. The days stay the base view, the arrows move by days, and `selection='multiple'` and `'range'` work on whole weeks.

The `grid` widget takes `unitOf`, the key a cell selects, and marks the cells of a selected unit with `data-range`; the `selection` fragment of core takes the matching `unit` option. `@vega-ui/i18n` exports `getISOWeekStart`, the first day of the week of an ISO day for a given first weekday.
