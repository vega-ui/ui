# MonthField Troubleshooting

## Value Is A Day, Not YYYY-MM

### Symptom

`onChangeValue` reports `2026-03-01` where `2026-03` was expected.

### Likely Cause

The value of `MonthField` is the ISO first day of the month, so it stays a plain date in every calendar system and matches the dates of `Calendar` and `MonthPicker`.

### How To Verify

- Log the value from `onChangeValue` after typing a full month.

### Fix

Store the first day as it is. If an API needs `YYYY-MM` and the field uses the Gregorian calendar, send `value.slice(0, 7)`; in other calendar systems convert with `@vega-ui/i18n` instead.

## Calendar Shows Days Or A Disabled Month Button

### Symptom

The calendar composition copied from `DateField` shows a day grid that never appears, or its month view button is disabled.

### Likely Cause

`MonthFieldCalendar` is a `Calendar` with `granularity="month"`: the months are the base view, so `CalendarDays` never shows and `CalendarViewButton view='month'` is disabled: there is no other month view to open.

### How To Verify

- Check the children of `MonthFieldCalendar` for `CalendarDays` and `CalendarViewButton view='month'`.

### Fix

Compose `CalendarHeader` with `CalendarViewButton view='year'` and `CalendarContent` with `CalendarMonths` and `CalendarYears`, as in [Minimal Composition](./index.md#minimal-composition).

## Submitted Value Is Not An ISO Date

### Symptom

The form submits `03.2026` instead of `2026-03-01`.

### Likely Cause

`MonthFieldInput` submits the text it shows under its `name`, like any native input.

### How To Verify

- Read the field from `FormData` in the submit handler.

### Fix

Keep the first day from `onChangeValue` in state and submit it through a hidden input of your own. See [Form/Integration](./examples.md#formintegration).

## Out-Of-Range Message Does Not Mention The Range

### Symptom

In Firefox or Safari, a month outside `min` and `max` shows a generic "match the requested format" message.

### Likely Cause

The field uses the message the browser gives a native month input. Firefox and Safari have no native month input, so they have no range message for it.

### How To Verify

- Type a month outside the range and submit in Firefox or Safari.

### Fix

Write your own message in `onInvalid` and show it with `HelperText invalid`, as in [Error](./examples.md#error).

## Two-Digit Year Reads The Wrong Century

### Symptom

With a format such as `MM/yy`, a typed year lands in an unexpected century.

### Likely Cause

A two-digit year is read within 80 years before and 19 years after the year of `today`. A wrong device date or `today` moves the window.

### How To Verify

- Check `today` on the root, or the date of the device when it is not set.

### Fix

Pass `today` explicitly, or use a four-digit year (`yyyy`) when months far in the past or future are expected.
