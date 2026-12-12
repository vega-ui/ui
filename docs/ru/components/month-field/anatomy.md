# MonthField: анатомия

## Обзор

`MonthField` — [составной компонент](../../glossary.md#составной-компонент-compound-component), который под одним корнем согласует ввод месяца с клавиатуры, необязательный календарь месяцев и общее значение месяца.

## Обязательные части

### `MonthField`

Обязательная. Владеет значением месяца, разбором и форматированием, `min` и `max`, локалью и календарной системой. Рендерит `TextField`, поэтому `size` и другие пропсы поля передаются сюда.

### `MonthFieldInput`

Обязательная. Текстовое поле месяца и года с маской.

## Необязательные части

### `MonthFieldTrigger`

Необязательная кнопка, открывающая календарь в поповере. Рендерит `Button` без собственного содержимого: передайте иконку календаря как children вместе с `square` и `aria-label` или `aria-labelledby`, текст вроде «Выбрать месяц» или свою кнопку через `asChild`.

### `MonthFieldCalendar`

Необязательный календарь месяцев, обычно внутри `Popover`. Это `Calendar` с `granularity="month"`; `locale`, `calendar`, `min`, `max` и `readOnly` он берёт из `MonthField`.

Его дети — части `Calendar`: `CalendarHeader` с `CalendarPrevButton`, `CalendarHeading` с `CalendarViewButton view='year'` и `CalendarNextButton`, затем `CalendarContent` с `CalendarMonths` и `CalendarYears`. `CalendarDays` и кнопки вида месяцев нет: месяцы — базовый вид.

## Порядок композиции

1. `MonthField`
2. `MonthFieldInput`
3. `Popover`
4. `MonthFieldTrigger`
5. `MonthFieldCalendar`
6. `CalendarHeader` и `CalendarContent` с `CalendarMonths` и `CalendarYears`

## Допустимые паттерны композиции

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

Один input — тоже допустимая композиция, например для срока действия карты; см. [Пограничный случай](./examples.md#пограничный-случай).

## Недопустимые паттерны композиции

### `MonthFieldInput` вне `MonthField`

У input нет состояния месяца, формата и ограничений, из которых он читает.

### `CalendarDays` внутри `MonthFieldCalendar`

При гранулярности месяца дни не показываются никогда: выбор месяца выбирает его. Не добавляйте `CalendarDays`, как и `CalendarViewButton view='month'`: в этом режиме она отключена.

### Триггер календаря без календаря

`MonthFieldTrigger` без `Popover` и `MonthFieldCalendar` обещает выбор, которого нет.
