# MonthField Examples

## Basic

### Basic: typed month with a calendar popover

A labelled field where users type a month or pick it in a popover calendar of months. `defaultValue` on the root is the ISO first day of the month; the input shows it in `format`, and the helper text tells users which format to type.

<!-- example: month-field/typed-month-with-a-calendar-popover.tsx -->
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

export default function TypedMonthWithACalendarPopover() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='billing-month'>Billing month</Label>
      <MonthField format='MM.yyyy' defaultValue='2026-03-01'>
        <MonthFieldInput id='billing-month' placeholder='mm.yyyy' aria-describedby='billing-month-hint' />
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
      <HelperText id='billing-month-hint'>Type the month as mm.yyyy or pick it.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Controlled/Stateful

### Controlled/Stateful: billing period

`value` and `onChangeValue` on the root keep the first day of the month in parent state. Buttons set it from outside, the summary derives the period from it, and `max` keeps future months out of the calendar. While the typed text is incomplete the value is `''`.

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

## Form/Integration

### Form/Integration: submitting an ISO month

`MonthFieldInput` submits the typed `01.2026` like a native input, so the form keeps the ISO first day from `onChangeValue` and submits it through a hidden input of its own: `FormData` gets `2026-01-01`. `required` blocks an empty month, the field itself makes an incomplete month invalid, and the reset handler restores the initial month.

<!-- example: month-field/submitting-an-iso-month.tsx -->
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
  Text,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

const DEFAULT_START = '2026-01-01';

export default function SubmittingAnIsoMonth() {
  const [start, setStart] = useState(DEFAULT_START);
  const [submitted, setSubmitted] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data)));
  };

  const onReset = () => {
    setStart(DEFAULT_START);
    setSubmitted('');
  };

  return (
    <form onSubmit={onSubmit} onReset={onReset} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='subscription-start'>Subscription starts</Label>
        <MonthField format='MM.yyyy' value={start} onChangeValue={setStart}>
          <MonthFieldInput id='subscription-start' required placeholder='mm.yyyy' aria-describedby='subscription-start-hint' />
          <Popover placement='bottom-end'>
            <PopoverTrigger asChild>
              <MonthFieldTrigger square aria-label='Choose start month'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
            </PopoverTrigger>
            <PopoverContent>
              <MonthFieldCalendar aria-label='Choose start month'>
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
        <input type='hidden' name='startMonth' value={start} />
        <HelperText id='subscription-start-hint'>The plan renews on the first day of this month.</HelperText>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
        <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
        <Button type='submit'>Save</Button>
      </div>
      {submitted && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{submitted}</code></Text>}
    </form>
  );
}
```
<!-- /example -->

## Error

### Error: months outside min and max

`min` and `max` disable the months outside them in the calendar, and a typed month outside them stays as typed and makes the input invalid, like a native month input. The field starts on `11.2024`, before `min`: **Build report** fails the browser's check, `onInvalid` sets the message, and `aria-invalid` with `HelperText invalid` shows it.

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

## Disabled

### Disabled: read-only month

`readOnly` on the root makes the input `readonly`, keeps the month submitted with the form, and still lets the calendar open to show it; picking another month does not change it.

<!-- example: month-field/read-only-month.tsx -->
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

export default function ReadOnlyMonth() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='contract-start'>Contract start</Label>
      <MonthField format='MM.yyyy' readOnly defaultValue='2025-09-01'>
        <MonthFieldInput name='contractStart' id='contract-start' aria-describedby='contract-start-hint' />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild>
            <MonthFieldTrigger square aria-label='Show contract start'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
          </PopoverTrigger>
          <PopoverContent>
            <MonthFieldCalendar aria-label='Show contract start'>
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
      <HelperText id='contract-start-hint'>Set by the signed contract. The month is still submitted with the form.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Edge

### Edge: card expiry with a two-digit year

A card expiry date is a month without a calendar: the input alone, with `format='MM/yy'`, `autoComplete='cc-exp'`, and `min` set to the current month so an expired card is invalid. A two-digit year is read within 80 years before and 19 years after the current year.

<!-- example: month-field/card-expiry.tsx -->
```tsx
import { HelperText, Label, MonthField, MonthFieldInput } from '@vega-ui/react';

const thisMonth = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
};

export default function CardExpiry() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 160 }}>
      <Label htmlFor='card-expiry'>Expiry date</Label>
      <MonthField format='MM/yy' min={thisMonth()}>
        <MonthFieldInput id='card-expiry' name='expiry' autoComplete='cc-exp' placeholder='mm/yy' aria-describedby='card-expiry-hint' />
      </MonthField>
      <HelperText id='card-expiry-hint'>As printed on the card.</HelperText>
    </div>
  );
}
```
<!-- /example -->

### Edge: month field in a non-Gregorian calendar

With `calendar` and `locale`, months are typed and picked in that calendar system. The value is still the ISO first day of the month: Farvardin 1405 of the Persian calendar starts on `2026-03-21`.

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
