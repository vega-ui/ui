# MonthField

## Doc Profile

`advanced interactive`

## Summary

`MonthField` is a [compound component](../../glossary.md#compound-component) for entering a month and a year, the counterpart of a native `<input type="month">`: a masked text input plus an optional calendar of months. Its value is the ISO `YYYY-MM-DD` first day of the month, so it works with any calendar system and with the dates of `Calendar`, `MonthPicker` and `DateField`.

## Imports

```tsx
import {
  MonthField,
  MonthFieldInput,
  MonthFieldCalendar,
  MonthFieldTrigger,
  type MonthFieldProps,
} from '@vega-ui/react';
```

## Exported Types

- `MonthFieldProps`
- `MonthFieldInputProps`
- `MonthFieldCalendarProps`
- `MonthFieldTriggerProps`

## Minimal Composition

<!-- example: month-field/minimal-composition.tsx -->
```tsx
import {
  CalendarContent,
  CalendarHeader,
  CalendarHeading,
  CalendarMonths,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarYearLabel,
  CalendarYears,
  CalendarYearsScroller,
  Icon,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  MonthPickerCell,
  MonthPickerLayout,
  Popover,
  PopoverContent,
  PopoverTrigger,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  return (
    <MonthField format='MM.yyyy'>
      <MonthFieldInput aria-label='Billing month' />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <MonthFieldTrigger square aria-label='Choose billing month'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
        </PopoverTrigger>
        <PopoverContent>
          <MonthFieldCalendar aria-label='Choose billing month'>
            <CalendarHeader>
              <CalendarPrevButton square aria-label='Previous year'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
              <CalendarHeading>
                <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
              </CalendarHeading>
              <CalendarNextButton square aria-label='Next year'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
            </CalendarHeader>
            <CalendarContent>
              <CalendarMonths>
                <MonthPickerLayout>
                  <MonthPickerCell />
                </MonthPickerLayout>
              </CalendarMonths>
              <CalendarYears>
                <CalendarYearsScroller>
                  <YearPickerScrollerContent>
                    <YearPickerScrollerLayout>
                      <YearPickerCell />
                    </YearPickerScrollerLayout>
                  </YearPickerScrollerContent>
                </CalendarYearsScroller>
              </CalendarYears>
            </CalendarContent>
          </MonthFieldCalendar>
        </PopoverContent>
      </Popover>
    </MonthField>
  );
}
```
<!-- /example -->

`MonthFieldCalendar` is a `Calendar` with `granularity="month"`: the months are its base view, so it needs no `CalendarDays`. The heading holds one `CalendarViewButton view='year'` that opens the years; the previous and next buttons step years.

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own, with your icon set, and import that component everywhere. `MyMonthField` passes its props to `MonthField`, its `id`, `name` and `placeholder` to the input, and takes the names of the calendar button and the year buttons as props. See [Component recipes](../../recipes.md).

<!-- example: month-field/recipe.tsx -->
```tsx
import {
  CalendarContent,
  CalendarHeader,
  CalendarHeading,
  MonthPickerCell,
  CalendarMonths,
  MonthPickerLayout,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  YearPickerCell,
  CalendarYearLabel,
  CalendarYears,
  YearPickerScrollerLayout,
  CalendarYearsScroller,
  YearPickerScrollerContent,
  Icon,
  Label,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  type MonthFieldProps,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import { useId } from 'react';

interface MyMonthFieldProps extends MonthFieldProps {
  name?: string
  placeholder?: string
  calendarLabel: string
  previousLabel: string
  nextLabel: string
}

export function MyMonthField({ id, name, placeholder, calendarLabel, previousLabel, nextLabel, ...props }: MyMonthFieldProps) {
  return (
    <MonthField {...props}>
      <MonthFieldInput id={id} name={name} placeholder={placeholder} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <MonthFieldTrigger square aria-label={calendarLabel}><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
        </PopoverTrigger>
        <PopoverContent>
          <MonthFieldCalendar aria-label={calendarLabel}>
            <CalendarHeader>
              <CalendarPrevButton square aria-label={previousLabel}><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
              <CalendarHeading>
                <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
              </CalendarHeading>
              <CalendarNextButton square aria-label={nextLabel}><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
            </CalendarHeader>
            <CalendarContent>
              <CalendarMonths>
                <MonthPickerLayout>
                  <MonthPickerCell />
                </MonthPickerLayout>
              </CalendarMonths>
              <CalendarYears>
                <CalendarYearsScroller>
                  <YearPickerScrollerContent>
                    <YearPickerScrollerLayout>
                      <YearPickerCell />
                    </YearPickerScrollerLayout>
                  </YearPickerScrollerContent>
                </CalendarYearsScroller>
              </CalendarYears>
            </CalendarContent>
          </MonthFieldCalendar>
        </PopoverContent>
      </Popover>
    </MonthField>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor={id}>Start month</Label>
      <MyMonthField
        id={id}
        name='start'
        format='MM.yyyy'
        placeholder='mm.yyyy'
        calendarLabel='Choose start month'
        previousLabel='Previous year'
        nextLabel='Next year'
      />
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `MonthField`: root state, format and constraints
- `MonthFieldInput`: typed month entry surface

## Optional Parts

- `MonthFieldTrigger`: calendar trigger button
- `MonthFieldCalendar`: calendar of months, usually mounted in `Popover`

## Composition Order

1. `MonthField`
2. `MonthFieldInput`
3. `Popover`
4. `MonthFieldTrigger`
5. `MonthFieldCalendar`

## Variants

- Input only, for example a card expiry date, or input plus a calendar of months
- Four-digit (`yyyy`) or two-digit (`yy`) year in `format`, in any order and with any text between them
- Constrained months through `min` and `max`

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)
- Locale and calendar system: `locale` and `calendar` root props, defaulting to `"en-US"` and the Gregorian calendar; see [Dates And Calendar Systems](../../i18n.md#locale-and-calendar-props)

## Edge Cases

- Any day passed as `value`, `defaultValue`, `min` or `max` stands for its month: `'2026-03-15'` is March 2026, and `onChangeValue` reports `'2026-03-01'`.
- In a non-Gregorian calendar the first day of the month is not the first of a Gregorian month: the Persian month Farvardin 1405 is `'2026-03-21'`.
- Partial typed text reports `''` and should not be treated as a final value.

## Common Mistakes

- Expecting `onChangeValue` to report `YYYY-MM` like a native month input; it reports the first day, `YYYY-MM-DD`.
- Composing `MonthFieldCalendar` with `CalendarDays` or a `CalendarViewButton view='month'`: the months are already the base view.
- Leaving the icon-only trigger or the calendar dialog without a name.
- Treating `min` and `max` as visual hints instead of validation rules.
