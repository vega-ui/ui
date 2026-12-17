# DateField Styling

## Overview

`DateField` styling is split across the inherited `TextField` surface, the optional popover-mounted calendar, and a small local contract on `DateFieldTrigger`.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--button-size` | `DateFieldTrigger` | Keeps the trigger aligned with input height. |
| `--button-padding-inline`, `--button-font-size`, `--button-line-height` | `DateFieldTrigger` | Padding, font size and line height of the field size; the `TextField` root sets them with `--button-size`, and a `size` on the trigger sets its own. |
| `--button-color` | `DateFieldTrigger` | Trigger icon color. |
| `--button-background-color-hover` | `DateFieldTrigger` | Hover background for the trigger. |
| `--button-color-hover` | `DateFieldTrigger` | Trigger icon color on hover. |
| `--button-color-active` | `DateFieldTrigger` | Trigger icon color while pressed. |
| `--button-background-color-active` | `DateFieldTrigger` | Trigger background while pressed. |

## Part-Level Variables

- `DateField`: inherits most field visuals from `TextField`.
- `DateFieldInput`: uses the same field surface and text treatment as other text-entry controls.
- `DateFieldTrigger`: defines local button variables that reference theme tokens such as `--text-color` and `--fills-quaternary-strong`.
- `DateFieldCalendar`: mostly follows `Calendar` and `Popover` styling contracts instead of a separate field-local variable set.

## State And Variant Interaction

- `size` on the root also sizes `DateFieldCalendar`, on the same scale; `size` on the calendar overrides it.
- `disabled` should dim both typed input and trigger affordance consistently.
- Error styling should come from the surrounding field state instead of ad-hoc trigger overrides.
- Theme-level tokens should drive the look before any component-local overrides.
- The error look follows `aria-invalid='true'`, `:user-invalid` or `[data-user-edited]:invalid` on `DateFieldInput`.

`DateField` writes the text of `DateFieldInput` itself, and Chromium and WebKit do not count that text as an edit of the user, so the input does not match `:user-invalid` after it. In your own CSS, pair `:user-invalid` with `[data-user-edited]:invalid`:

```css
.check-in:has(input:is(:user-invalid, [data-user-edited]:invalid)) label {
  color: var(--color-error);
}
```

## Examples

<!-- example: date-field/examples.css -->
```css
.billingDateFieldTrigger {
  --button-color: var(--label-secondary);
  --button-background-color-hover: var(--fills-secondary-strong);
}
```
<!-- /example -->

<!-- example: date-field/styling-examples.css -->
```css
.compactDateFieldTrigger {
  --button-size: 32px;
}
```
<!-- /example -->

The icon of `DateFieldTrigger` is its children, so any icon fits; with `square` the button keeps its size and states, and the `aria-label` keeps its name.

<!-- example: date-field/custom-trigger-icon.tsx -->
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
  DateField,
  DateFieldCalendar,
  DateFieldInput,
  DateFieldTrigger,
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
    <DateField format='dd.MM.yyyy'>
      <DateFieldInput aria-label='Invoice date' />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateFieldTrigger square aria-label='Choose date'>
            <Icon><CalendarDaysIcon /></Icon>
          </DateFieldTrigger>
        </PopoverTrigger>
        <PopoverContent>
          <DateFieldCalendar aria-label='Choose date'>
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
          </DateFieldCalendar>
        </PopoverContent>
      </Popover>
    </DateField>
  );
}
```
<!-- /example -->

## Do Not Override

- Do not force trigger colors that hide focus or invalid states.
- Do not restyle the calendar here; use `Calendar` or `Popover` contracts for that layer.
- Do not replace semantic theme tokens with raw palette values inside field-level overrides.
