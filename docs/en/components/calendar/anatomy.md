# Calendar Anatomy

## Overview

`Calendar` owns the focused day (and with it the shown month), the current view, selection state, disabled-date rules, locale and calendar system, and keyboard coordination across the day, month, and year views.

## Required Parts

### `Calendar`

Root provider for the date-selection model.

- Required: yes
- Owns: view state, focused day, selection state, disabled-date logic, `locale` and `calendar`

## Optional Parts

### `CalendarHeader`

Header wrapper for navigation and view switching.

### `CalendarPrevButton` / `CalendarNextButton`

Show the previous or next page of the current view. In the days they move the focused day to the same day of the previous or next month, and the focus stays on the button; in the years they show the previous or next page of years. Hidden in the months view, and in the days when the previous or next month is outside `min` / `max`. They render a `Button` with no content of their own: pass a chevron as children with `square` and an `aria-label` or `aria-labelledby`, a text like "Next month", or your own button with `asChild`. An `svg` inside them is mirrored in a right-to-left layout, so one chevron serves both directions.

### `CalendarHeading`

Heading of the shown month, an `<h2 aria-live="polite">` by default; `as` picks another heading level to fit the outline of the page. It names the day grid: `CalendarDays` gets `aria-labelledby` pointing to it, unless you pass your own `aria-label` or `aria-labelledby`. Usually it wraps the `CalendarViewButton`s, so they are the visible month and year; without children it shows the month and the year.

### `CalendarViewButton`

`view='month'` or `view='year'` toggles that view; pressing it again goes back to the days. It is pressed (`aria-pressed`) while its view is shown.

### `CalendarMonthLabel` / `CalendarYearLabel`

Month and year of the focused day in the locale and calendar system of the root.

### `CalendarContent`

Main content wrapper for the views.

### `CalendarDays`

Day view, a `DayPicker` that takes its state from the root. Its children are `CalendarWeekdays` and `DayPickerLayout`, or `CalendarDaysScroller` with pages of `DayPickerScrollerLayout`. It stays mounted (inert) while the month or year view is open, so the calendar keeps its size.

### `CalendarWeekdays`

Row of weekday names in the locale of the root, starting on the first day of its week. Prop: `format` (`'long' | 'short' | 'narrow'`, default `'short'`). Its required children are the template of a weekday, usually `<CalendarWeekday />`; read the weekday with `useCalendarWeekdayContext()`.

### `CalendarDaysScroller`

Optional swiping between months: the scroller holds a `DayPickerScrollerContent` per month, and swiping to a month moves the focused day to the same day there. The previous and next buttons scroll it. Prop of the scroller: `onChangePeriod`. Without the scroller the days show only the month of the focused day and the buttons switch it at once.

### Day grid

`DayPickerLayout` right in `CalendarDays` shows the month of the focused day; `DayPickerScrollerLayout` inside `DayPickerScrollerContent` shows the month of the page. Props: `format`, `includeOverflowDays`. The days of other months that `includeOverflowDays` adds have `data-outside-month` and are selected like any day; without it the empty cells have `data-empty`.

### `CalendarMonths`

Month view, a `MonthPicker` that takes its state from the root: the months of the year of the focused day, 12 or 13 depending on the calendar system. Mounted while the view is open and until its exit transition ends. `MonthPickerLayout` lays them out; props: `cols`, `format`.

### `CalendarYears` / `CalendarYearsScroller`

Year view, a `YearPicker` that takes its state from the root: pages of 12 years. Mounted while the view is open and until its exit transition ends. `YearPickerLayout` right in `CalendarYears` shows the page of the focused year and the buttons switch pages at once; `YearPickerScrollerLayout` inside `CalendarYearsScroller` and `YearPickerScrollerContent` makes the pages swipeable. Prop of both layouts: `format`.

### Cell templates

Children of the day, month, and year layouts are required and rendered once per cell inside a cell context; usually `<DayPickerCell />`, `<MonthPickerCell />`, or `<YearPickerCell />`, which shows the formatted label. Read the cell with `useDayPickerCellContext()`, `useMonthPickerCellContext()`, or `useYearPickerCellContext()`.

## Composition Order

Typical composition:

1. `Calendar`
2. `CalendarHeader` with the navigation buttons and `CalendarHeading`, which wraps the view buttons
3. `CalendarContent`
4. `CalendarDays`, `CalendarMonths`, `CalendarYears`; only the current view is visible, and the month and year views are mounted only while open or closing

## Valid Composition Patterns

The month and year views are optional. A day-only calendar keeps `CalendarDays` alone in `CalendarContent` and shows the month and year as text inside `CalendarHeading` between the navigation buttons; without `CalendarMonths` and `CalendarYears` there is nothing for a `CalendarViewButton` to open, so leave it out. The full composition is in [Minimal Composition](./index.md#minimal-composition).

<!-- example: calendar/valid-composition-patterns.tsx -->
```tsx
import {
  Calendar,
  CalendarContent,
  CalendarDays,
  CalendarDaysScroller,
  CalendarHeader,
  CalendarHeading,
  CalendarMonthLabel,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarYearLabel,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Icon,
  Text,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

export default function ValidCompositionPatterns() {
  return (
    <Calendar locale='en-US'>
      <CalendarHeader>
        <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
        <CalendarHeading>
          <Text style={{ fontWeight: 600 }}>
            <CalendarMonthLabel /> <CalendarYearLabel />
          </Text>
        </CalendarHeading>
        <CalendarNextButton square aria-label='Next month'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
      </CalendarHeader>
      <CalendarContent>
        <CalendarDays>
          <CalendarWeekdays>
            <CalendarWeekday />
          </CalendarWeekdays>
          <CalendarDaysScroller>
            <DayPickerScrollerContent>
              <DayPickerScrollerLayout>
                <DayPickerCell />
              </DayPickerScrollerLayout>
            </DayPickerScrollerContent>
          </CalendarDaysScroller>
        </CalendarDays>
      </CalendarContent>
    </Calendar>
  );
}
```
<!-- /example -->

## Invalid Composition Patterns

### View parts outside `Calendar`

The views and cell templates rely on root context. Moving them outside `Calendar` breaks coordination.

### Custom cell templates without `DayPickerCell`

A template must render `DayPickerCell` (or `MonthPickerCell`, `YearPickerCell`) as the cell; content goes inside it. Without it the grid loses selection, focus, and disabled states.

### Treating day, month, and year views as isolated widgets

They are coordinated views of the same calendar state model, not unrelated components.
