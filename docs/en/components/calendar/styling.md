# Calendar Styling

## Overview

`Calendar` styling is distributed across header controls, content sizing, and the day, month, and year views. Most customization should start at the theme level.

## Public CSS Variables

The current implementation exposes more sizing and layout behavior than stable `--calendar-*` hooks. Treat theme tokens and documented size props as the primary styling surface.

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--calendar-content-min-inline-size` | `CalendarContent` | minimum width, seven controls of the size |
| `--calendar-weekday-font-size`, `--calendar-weekday-line-height`, `--calendar-weekday-font-weight`, `--calendar-weekday-letter-spacing` | `CalendarWeekday` | text of the weekday names, unless the weekday has its own `textStyle` |
| transition tokens | views and nav buttons | animated view changes |
| button tokens | view buttons | inherited button-like sizing |

## Part-Level Variables

### Content

The root has `data-size` and `data-variant`. For each size it sets `--calendar-content-min-inline-size` and the `--calendar-weekday-*` text variables, and `CalendarContent` and `CalendarWeekday` inherit them.

### Navigation Buttons

Navigation buttons rely on transition tokens and shared button styling patterns.

### Views

`CalendarDays`, `CalendarMonths`, and `CalendarYears` animate view changes through shared transition tokens.

## State And Variant Interaction

- day cells carry `data-outside-month` (a day of another month, dimmed while not selected) and `data-empty` (an empty cell around the month, out of pointer events); a range or a week that goes on into another month paints its band over the empty cells of the row with `data-range="between"`. See [DayPicker Styling](../day-picker/styling.md)
- the root is as wide as its content, `inline-size: min-content`; stretch it with `width: 100%` on your class
- size changes the content width and view spacing
- custom day templates affect perceived density more than root styling does

## Examples

### Theme-first calendar tuning

<!-- example: calendar/theme-first-calendar-tuning.css -->
```css
.brand-theme {
  --surface-primary: var(--color-orange-0);
  --focus-color: var(--color-orange-accent-400);
}
```
<!-- /example -->

### Dense embedded calendar

The root is always as wide as its content. `size` and `variant` on the root go to the day, month and year grids as their own props. The previous, next and view buttons inherit them through the size and variant properties of [Button](../button/styling.md) and [ButtonBase](../button-base/styling.md) that the root sets, unless a button has its own `size` or `variant`; the other parts inherit the size through custom properties. Shorter formats (`format='short'` on the month label and months, `format='narrow'` on the weekdays) keep the header and the month view inside the narrow width.

<!-- example: calendar/dense-embedded-calendar.tsx -->
```tsx
import {
  Calendar,
  CalendarContent,
  CalendarDays,
  CalendarDaysScroller,
  CalendarHeader,
  CalendarHeading,
  CalendarMonthLabel,
  CalendarMonths,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarYearLabel,
  CalendarYears,
  CalendarYearsScroller,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Icon,
  MonthPickerCell,
  MonthPickerLayout,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

export default function DenseEmbeddedCalendar() {
  return (
    <Calendar size='sm' variant='primary' locale='en-US' defaultValue='2026-11-18'>
      <CalendarHeader>
        <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
        <CalendarHeading>
          <CalendarViewButton view='month'><CalendarMonthLabel format='short' /></CalendarViewButton>
          <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
        </CalendarHeading>
        <CalendarNextButton square aria-label='Next month'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
      </CalendarHeader>
      <CalendarContent>
        <CalendarDays>
          <CalendarWeekdays format='narrow'>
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
        <CalendarMonths>
          <MonthPickerLayout cols={4} format='short'>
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
    </Calendar>
  );
}
```
<!-- /example -->

## Do Not Override

- do not invent undocumented `--calendar-*` variables as if they were public API
- do not restyle custom date cells in a way that hides focus or disabled state
