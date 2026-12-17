# Calendar: стилизация

## Обзор

Стилизация `Calendar` распределена между элементами управления в заголовке, размерами содержимого и видами дней, месяцев и лет. Большую часть настройки стоит начинать с уровня темы.

## Публичные CSS-переменные

Текущая реализация раскрывает больше поведения размеров и раскладки, чем стабильных хуков `--calendar-*`. Считайте токены темы и задокументированные пропсы размера основной поверхностью стилизации.

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--calendar-content-min-inline-size` | `CalendarContent` | минимальная ширина, семь контролов размера |
| `--calendar-weekday-font-size`, `--calendar-weekday-line-height`, `--calendar-weekday-font-weight`, `--calendar-weekday-letter-spacing` | `CalendarWeekday` | текст названий дней недели, если у дня недели нет своего `textStyle` |
| токены переходов | виды и кнопки навигации | анимированная смена видов |
| токены кнопок | кнопки видов | унаследованные размеры как у кнопок |

## Переменные уровня частей

### Содержимое

У корня есть `data-size` и `data-variant`. Для каждого размера он задаёт `--calendar-content-min-inline-size` и текстовые переменные `--calendar-weekday-*`, а `CalendarContent` и `CalendarWeekday` их наследуют.

### Кнопки навигации

Кнопки навигации опираются на токены переходов и общие паттерны стилизации кнопок.

### Виды

`CalendarDays`, `CalendarMonths` и `CalendarYears` анимируют смену видов через общие токены переходов.

## Взаимодействие состояний и вариантов

- у ячеек дней есть `data-outside-month` (день другого месяца, приглушён, пока не выбран) и `data-empty` (пустая ячейка вокруг месяца, без событий указателя); диапазон или неделя, которые продолжаются в другом месяце, красят полосу через пустые ячейки строки с `data-range="between"`. См. [Стилизация DayPicker](../day-picker/styling.md)
- корень шириной со своё содержимое, `inline-size: min-content`; растяните его через `width: 100%` на своём классе
- размер меняет ширину содержимого и отступы видов
- пользовательские шаблоны дней влияют на воспринимаемую плотность сильнее, чем стили корня

## Примеры

### Настройка календаря через тему

<!-- example: calendar/theme-first-calendar-tuning.css -->
```css
.brand-theme {
  --surface-primary: var(--color-orange-0);
  --focus-color: var(--color-orange-accent-400);
}
```
<!-- /example -->

### Плотный встроенный календарь

Корень всегда шириной со своё содержимое. `size` и `variant` корня передаются сеткам дней, месяцев и лет как их собственные пропсы. Кнопки «назад», «вперёд» и видов наследуют их через свойства размера и варианта [Button](../button/styling.md) и [ButtonBase](../button-base/styling.md), которые задаёт корень, если у кнопки нет своих `size` или `variant`; остальные части наследуют размер через пользовательские свойства. Короткие форматы (`format='short'` у подписи и вида месяцев, `format='narrow'` у дней недели) удерживают заголовок и вид месяцев в узкой ширине.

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

## Не переопределяйте

- не придумывайте незадокументированные переменные `--calendar-*`, как будто они публичный API
- не стилизуйте пользовательские ячейки дат так, чтобы скрыть фокус или отключённое состояние
