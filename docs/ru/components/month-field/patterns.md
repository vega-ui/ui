# MonthField: паттерны

## Расчётный месяц или месяц отчёта

Когда использовать:

- Выписка, счёт, расчёт зарплаты или отчёт охватывает один календарный месяц.
- Пользователи чаще переключаются между соседними месяцами, чем вводят месяц.

Заметки по композиции:

- Храните первый день месяца в состоянии через `value` и `onChangeValue`, а конец периода вычисляйте в слое приложения.
- Используйте `max`, чтобы убрать из календаря месяцы без данных, например будущие.
- Ставьте рядом с полем быстрые варианты вроде «Этот месяц» или «Прошлый месяц» — кнопки ghost, которые задают `value`.

Компромиссы:

- Один элемент управления и одно значение на весь период.
- Конец периода, часовой пояс и правила финансового года остаются в вашем коде.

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

## Поле месяца в формах с насыщенной валидацией

Когда использовать:

- Месяц участвует в валидации при отправке.
- Правило диапазона, например «не раньше января 2025», нужно объяснить пользователям.

Заметки по композиции:

- Используйте нативный `required` на `MonthFieldInput` для обязательности; неполный месяц или месяц вне диапазона поле делает невалидным само.
- Показывайте сообщение через `HelperText invalid`, связанный через `aria-describedby`, и пишите его сами в `onInvalid`: в Firefox и Safari сообщение браузера не упоминает диапазон.
- Отправляйте ISO-строку первого дня через свой скрытый input, как в [Форма/интеграция](./examples.md#формаинтеграция).

Компромиссы:

- Нативная проверка ограничений без дополнительной библиотеки.
- Проверяйте тот же диапазон на сервере.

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

## Поле месяца в негригорианском календаре

Когда использовать:

- Пользователи вводят и читают месяцы в персидском, еврейском, буддийском, исламском или другом календаре.

Заметки по композиции:

- Создайте календарь один раз через `createCalendarSystem`, вне компонента (см. [Даты и календарные системы](../../i18n.md#адаптер-календарной-системы)), и передайте его в проп `calendar` корня вместе с `locale`.
- Календарь показывает 12 или 13 месяцев года этой системы, как в високосном году еврейского календаря.
- `value`, `min` и `max` остаются ISO-днями `YYYY-MM-DD`; месяц, к которому относится день, определяется в этой системе.

Компромиссы:

- Родные названия месяцев и високосные месяцы без изменения хранимого значения.
- Первый день месяца не совпадает с первым числом григорианского месяца, поэтому не обрезайте там значение до `YYYY-MM`.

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
