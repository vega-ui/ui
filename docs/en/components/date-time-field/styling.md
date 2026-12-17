# DateTimeField Styling

## Overview

`DateTimeField` styling is split across the inherited `TextField` surface, the popover-mounted calendar, and a small local contract on `DateTimeFieldTrigger`.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--button-size` | `DateTimeFieldTrigger` | Keeps the trigger aligned with input height. |
| `--button-padding-inline`, `--button-font-size`, `--button-line-height` | `DateTimeFieldTrigger` | Padding, font size and line height of the field size; the `TextField` root sets them with `--button-size`, and a `size` on the trigger sets its own. |
| `--button-color` | `DateTimeFieldTrigger` | Trigger icon color. |
| `--button-background-color-hover` | `DateTimeFieldTrigger` | Hover background for the trigger. |
| `--button-color-hover` | `DateTimeFieldTrigger` | Trigger icon color on hover. |
| `--button-color-active` | `DateTimeFieldTrigger` | Trigger icon color while pressed. |
| `--button-background-color-active` | `DateTimeFieldTrigger` | Trigger background while pressed. |

## Part-Level Variables

- `DateTimeField`: inherits most visuals from `TextField`.
- `DateTimeFieldInput`: follows the same field surface model as other text-entry controls.
- `DateTimeFieldTrigger`: uses local button variables backed by theme tokens.
- `DateTimeFieldCalendar`: follows `Calendar` and `Popover` styling contracts.

## State And Variant Interaction

- `size` on the root also sizes `DateTimeFieldCalendar`, on the same scale; `size` on the calendar overrides it. The time wheels in its popover take the size of the field through the inherited `--input-*` properties, and a `Button` without `size` there, like the time button, through the inherited `--button-*` properties.
- Disabled state should dim the input and trigger together.
- Error styling should come from the surrounding field state.
- Time-specific semantics should remain readable even when the control is compressed into dense forms.
- The error look follows `aria-invalid='true'`, `:user-invalid` or `[data-user-edited]:invalid` on `DateTimeFieldInput`.

`DateTimeField` writes the text of `DateTimeFieldInput` itself, and Chromium and WebKit do not count that text as an edit of the user, so the input does not match `:user-invalid` after it. In your own CSS, pair `:user-invalid` with `[data-user-edited]:invalid`:

```css
.meeting-start:has(input:is(:user-invalid, [data-user-edited]:invalid)) label {
  color: var(--color-error);
}
```

## Examples

<!-- example: date-time-field/examples.css -->
```css
.scheduleTrigger {
  --button-color: var(--label-secondary);
  --button-background-color-hover: var(--fills-secondary-strong);
}
```
<!-- /example -->

<!-- example: date-time-field/styling-examples.css -->
```css
.compactScheduleTrigger {
  --button-size: 32px;
}
```
<!-- /example -->

The icon of `DateTimeFieldTrigger` is its children, so any icon fits; with `square` the button keeps its size and states, and the `aria-label` keeps its name.

<!-- example: date-time-field/custom-trigger-icon.tsx -->
```tsx
import { CalendarDaysIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import {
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
  DateTimeField,
  DateTimeFieldCalendar,
  DateTimeFieldInput,
  DateTimeFieldTrigger,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Icon,
  MonthPickerCell,
  MonthPickerLayout,
  Popover,
  PopoverContent,
  PopoverTrigger,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';

export default function CustomTriggerIcon() {
  return (
    <DateTimeField format='dd.MM.yyyy, HH:mm' style={{ width: '100%', maxWidth: 320 }}>
      <DateTimeFieldInput aria-label='Pickup' />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateTimeFieldTrigger square aria-label='Choose date'>
            <Icon><CalendarDaysIcon /></Icon>
          </DateTimeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Choose date'>
          <DateTimeFieldCalendar>
            <CalendarHeader>
              <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
              <CalendarHeading>
                <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
                <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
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
          </DateTimeFieldCalendar>
        </PopoverContent>
      </Popover>
    </DateTimeField>
  );
}
```
<!-- /example -->

## Do Not Override

- Do not hide focus or invalid states with custom trigger colors.
- Do not use this file to restyle the calendar layer; use `Calendar` and `Popover` contracts instead.
- Do not replace semantic theme tokens with raw palette values in field-level overrides.
