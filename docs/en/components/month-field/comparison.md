# MonthField Comparison

## Quick Decision Rule

Use `MonthField` when the value is a month of a year and users should be able to type it, pick it, or both.

## `MonthField` vs `DateField`

Use `MonthField` when the day does not matter: a billing period, a report month, a card expiry date.

Use `DateField` when the stored value is a specific day.

Main trade-off: `MonthField` asks for less and cannot hold a day, while `DateField` is precise but makes users pick a day the product ignores.

## `MonthField` vs `MonthPicker`

Use `MonthField` for one month in a form field, with typing and an on-demand calendar.

Use `MonthPicker` for an always-visible grid of the months of one year, also for several months or a range.

Main trade-off: `MonthField` fits a form row, while `MonthPicker` is a visible picking surface without a text input.

## `MonthField` vs `Calendar`

Use `MonthField` when the month belongs in a form-like field.

Use `Calendar` with `granularity="month"` for an always-visible month calendar with year navigation.

Main trade-off: `MonthField` adds typing, validation and a popover, while `Calendar` stays on screen.

## Choose This Component When

- The value is one month of one year.
- Users may type the month directly.
- The control belongs in a form row, a filter bar or a settings panel.

## Do Not Choose This Component When

- The value is a day, a range of days, or a timestamp.
- The UI needs several months or a range of months; use `MonthPicker` with `selection`.
- The month should be picked on an always-visible surface.
