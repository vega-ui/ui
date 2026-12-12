# MonthField Anatomy

## Overview

`MonthField` is a [compound component](../../glossary.md#compound-component) that coordinates typed month entry, an optional calendar of months, and the shared month value under one root.

## Required Parts

### `MonthField`

Required. Owns the month value, parsing and formatting, `min` and `max`, and the locale and calendar system. It renders a `TextField`, so `size` and the other field props go here.

### `MonthFieldInput`

Required. The masked text input of the month and the year.

## Optional Parts

### `MonthFieldTrigger`

Optional button that opens the calendar popover. It renders a `Button` with no content of its own: pass a calendar icon as children with `square` and an `aria-label` or `aria-labelledby`, a text like "Choose month", or your own button with `asChild`.

### `MonthFieldCalendar`

Optional calendar of months, usually mounted inside `Popover`. It is a `Calendar` with `granularity="month"` and takes `locale`, `calendar`, `min`, `max` and `readOnly` from `MonthField`.

Its children are the `Calendar` parts: `CalendarHeader` with `CalendarPrevButton`, `CalendarHeading` with `CalendarViewButton view='year'`, and `CalendarNextButton`, then `CalendarContent` with `CalendarMonths` and `CalendarYears`. There is no `CalendarDays` and no month view button: the months are the base view.

## Composition Order

1. `MonthField`
2. `MonthFieldInput`
3. `Popover`
4. `MonthFieldTrigger`
5. `MonthFieldCalendar`
6. `CalendarHeader` and `CalendarContent` with `CalendarMonths` and `CalendarYears`

## Valid Composition Patterns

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

An input alone is a valid composition too, for example a card expiry date; see [Edge](./examples.md#edge).

## Invalid Composition Patterns

### `MonthFieldInput` outside `MonthField`

The input has no month state, format or constraints to read.

### `CalendarDays` inside `MonthFieldCalendar`

Month granularity never shows the days: picking a month selects it. Leave `CalendarDays` out, and `CalendarViewButton view='month'` too: it is disabled in this mode.

### Calendar trigger without a calendar

`MonthFieldTrigger` without `Popover` and `MonthFieldCalendar` suggests a picker that does not exist.
