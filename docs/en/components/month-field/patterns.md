# MonthField Patterns

## Billing Or Report Month

When to use:

- A statement, an invoice, a payroll run or a report covers one calendar month.
- Users switch between nearby months more often than they type one.

Composition notes:

- Keep the first day of the month in state with `value` and `onChangeValue`, and derive the period end in the application layer.
- Use `max` to keep months without data, such as future months, out of the calendar.
- Put shortcuts like "This month" or "Last month" next to the field as ghost buttons that set `value`.

Trade-offs:

- One control and one value for the whole period.
- The period end, time zone and fiscal rules stay in your code.

<!-- example: month-field/billing-period.tsx -->
```tsx
import { useState } from 'react';
import {
  Button,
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
  Label,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  MonthPickerCell,
  MonthPickerLayout,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Text,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const yearFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'UTC' });

const monthStart = (offset: number) => {
  const today = new Date();
  const start = new Date(Date.UTC(today.getFullYear(), today.getMonth() + offset, 1));

  return start.toISOString().slice(0, 10);
};

const describePeriod = (month: string) => {
  const start = new Date(month);
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0));

  return `${dayFormat.format(start)} – ${dayFormat.format(end)}, ${yearFormat.format(end)}`;
};

export default function BillingPeriod() {
  const [month, setMonth] = useState(() => monthStart(-1));

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='statement-month'>Statement month</Label>
        <MonthField format='MM.yyyy' max={monthStart(0)} value={month} onChangeValue={setMonth}>
          <MonthFieldInput id='statement-month' placeholder='mm.yyyy' />
          <Popover placement='bottom-end'>
            <PopoverTrigger asChild>
              <MonthFieldTrigger square aria-label='Choose statement month'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
            </PopoverTrigger>
            <PopoverContent>
              <MonthFieldCalendar aria-label='Choose statement month'>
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
      </div>
      <div role='group' aria-label='Quick months' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-3)' }}>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setMonth(monthStart(0))}>This month</Button>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setMonth(monthStart(-1))}>Last month</Button>
        <Button size='sm' variant='secondary' appearance='transparent' onClick={() => setMonth('')}>Clear</Button>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <Text aria-live='polite'>{month ? `Billing period: ${describePeriod(month)}` : 'No complete month'}</Text>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
          Value: {month ? <code>{month}</code> : <code>''</code>}
        </Text>
      </div>
    </div>
  );
}
```
<!-- /example -->

## Month Field In Validation-Heavy Forms

When to use:

- The month takes part in submit validation.
- A range rule, like "no earlier than January 2025", must be explained to users.

Composition notes:

- Use native `required` on `MonthFieldInput` for presence; the field makes an incomplete or out-of-range month invalid itself.
- Show the message with `HelperText invalid`, linked through `aria-describedby`, and write it yourself in `onInvalid`: in Firefox and Safari the browser message does not mention the range.
- Submit the ISO first day through a hidden input of your own, as in [Form/Integration](./examples.md#formintegration).

Trade-offs:

- Native constraint validation with no extra library.
- Check the same range on the server.

<!-- example: month-field/months-outside-min-and-max.tsx -->
```tsx
import { FormEvent, useState } from 'react';
import {
  Button,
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
  HelperText,
  Icon,
  Label,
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

const HINT = 'From 01.2025 to 12.2026, as mm.yyyy.';

export default function MonthsOutsideMinAndMax() {
  const [error, setError] = useState('');
  const invalid = error !== '';

  const onInvalid = (event: FormEvent<HTMLInputElement>) => {
    if (event.currentTarget.validity.valueMissing) {
      setError('Enter the report month.');
      return;
    }

    setError('Enter a full month from 01.2025 to 12.2026.');
  };

  return (
    <form onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='report-month'>Report month</Label>
        <MonthField format='MM.yyyy' min='2025-01-01' max='2026-12-01' defaultValue='2024-11-01'>
          <MonthFieldInput
            name='reportMonth'
            id='report-month'
            required
            placeholder='mm.yyyy'
            aria-invalid={invalid}
            aria-describedby='report-month-hint'
            onInvalid={onInvalid}
            onInput={() => setError('')}
          />
          <Popover placement='bottom-end'>
            <PopoverTrigger asChild>
              <MonthFieldTrigger square aria-label='Choose report month'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
            </PopoverTrigger>
            <PopoverContent>
              <MonthFieldCalendar aria-label='Choose report month'>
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
        <HelperText id='report-month-hint' invalid={invalid}>{invalid ? error : HINT}</HelperText>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
        <Button type='submit'>Build report</Button>
      </div>
    </form>
  );
}
```
<!-- /example -->

## Month Field In A Non-Gregorian Calendar

When to use:

- Users type and read months in a Persian, Hebrew, Buddhist, Islamic or other calendar.

Composition notes:

- Create the calendar once with `createCalendarSystem`, outside the component (see [Dates And Calendar Systems](../../i18n.md#calendar-system-adapter)), and pass it to the `calendar` prop of the root, together with `locale`.
- The calendar shows 12 or 13 months of the year of that system, like the Hebrew leap year.
- `value`, `min` and `max` stay ISO `YYYY-MM-DD` days; the month a day belongs to is read in that system.

Trade-offs:

- Native month names and leap months without changing the stored value.
- The first day of a month is not the first of a Gregorian month, so do not slice the value to `YYYY-MM` there.

<!-- example: month-field/month-field-in-a-non-gregorian-calendar.tsx -->
```tsx
import { useState } from 'react';
import { createCalendarSystem } from '@vega-ui/i18n';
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
  Label,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  MonthPickerCell,
  MonthPickerLayout,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Text,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

const persianCalendar = createCalendarSystem('persian');

export default function MonthFieldInANonGregorianCalendar() {
  const [month, setMonth] = useState('2026-03-21');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='persian-month'>ماه گزارش</Label>
        <MonthField
          format='yyyy/MM'
          calendar={persianCalendar}
          locale='fa-IR'
          value={month}
          onChangeValue={setMonth}
        >
          <MonthFieldInput id='persian-month' placeholder='yyyy/mm' />
          <Popover placement='bottom-end'>
            <PopoverTrigger asChild>
              <MonthFieldTrigger square aria-label='انتخاب ماه'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
            </PopoverTrigger>
            <PopoverContent>
              <MonthFieldCalendar aria-label='انتخاب ماه'>
                <CalendarHeader>
                  <CalendarPrevButton square aria-label='سال قبل'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
                  <CalendarHeading>
                    <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
                  </CalendarHeading>
                  <CalendarNextButton square aria-label='سال بعد'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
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
      </div>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        Stored value: {month ? <code>{month}</code> : 'no complete month'}
      </Text>
    </div>
  );
}
```
<!-- /example -->
