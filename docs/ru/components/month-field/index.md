# MonthField

## Профиль документа

`advanced interactive`

## Кратко

`MonthField` — [составной компонент](../../glossary.md#составной-компонент-compound-component) для ввода месяца и года, аналог нативного `<input type="month">`: текстовое поле с маской и необязательный календарь месяцев. Его значение — ISO-строка `YYYY-MM-DD` первого дня месяца, поэтому он работает с любой календарной системой и с датами `Calendar`, `MonthPicker` и `DateField`.

## Импорт

```tsx
import {
  MonthField,
  MonthFieldInput,
  MonthFieldCalendar,
  MonthFieldTrigger,
  type MonthFieldProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `MonthFieldProps`
- `MonthFieldInputProps`
- `MonthFieldCalendarProps`
- `MonthFieldTriggerProps`

## Минимальная композиция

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

`MonthFieldCalendar` — это `Calendar` с `granularity="month"`: месяцы — его базовый вид, поэтому `CalendarDays` не нужен. В заголовке одна `CalendarViewButton view='year'`, которая открывает годы; кнопки «назад» и «вперёд» листают годы.

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле, со своим набором иконок, и импортируйте этот компонент везде. `MyMonthField` передаёт свои пропсы в `MonthField`, свои `id`, `name` и `placeholder` — в input, а названия кнопки календаря и кнопок года принимает пропсами. См. [Рецепты компонентов](../../recipes.md).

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

## Обязательные части

- `MonthField`: владелец корневого состояния, формата и ограничений
- `MonthFieldInput`: поверхность для ввода месяца

## Необязательные части

- `MonthFieldTrigger`: кнопка-триггер календаря
- `MonthFieldCalendar`: календарь месяцев, обычно монтируется в `Popover`

## Порядок композиции

1. `MonthField`
2. `MonthFieldInput`
3. `Popover`
4. `MonthFieldTrigger`
5. `MonthFieldCalendar`

## Варианты

- Только input, например срок действия карты, или input вместе с календарём месяцев
- Четырёхзначный (`yyyy`) или двузначный (`yy`) год в `format`, в любом порядке и с любым текстом между ними
- Ограничение месяцев через `min` и `max`

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)
- Локаль и календарная система: пропсы корня `locale` и `calendar`, по умолчанию — `"en-US"` и григорианский календарь; см. [Даты и календарные системы](../../i18n.md#пропсы-локали-и-календаря)

## Пограничные случаи

- Любой день, переданный в `value`, `defaultValue`, `min` или `max`, означает свой месяц: `'2026-03-15'` — это март 2026, а `onChangeValue` сообщит `'2026-03-01'`.
- В негригорианском календаре первый день месяца не совпадает с первым числом григорианского месяца: персидский месяц фарвардин 1405 — это `'2026-03-21'`.
- Частично введённый текст даёт `''`, и его не следует считать итоговым значением.

## Частые ошибки

- Ожидание, что `onChangeValue` сообщит `YYYY-MM`, как нативное поле месяца; он сообщает первый день, `YYYY-MM-DD`.
- Композиция `MonthFieldCalendar` с `CalendarDays` или `CalendarViewButton view='month'`: месяцы уже базовый вид.
- Триггер только с иконкой или диалог календаря без имени.
- Восприятие `min` и `max` как визуальных подсказок, а не правил валидации.
