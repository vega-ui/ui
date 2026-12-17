# DayPicker: стилизация

## Обзор

`DayPicker` не определяет большой локальной CSS-поверхности. Большая часть внешнего вида наследуется от `Grid` и экспортируемых примитивов элементов и раскладки, из которых он составлен.

## Публичные CSS-переменные

В текущей реализации нет значимых публичных CSS-переменных, специфичных для DayPicker.

Цвета и поверхности на уровне темы должны приходить из [Тем](../../styling/themes.md) и [Токенов](../../styling/tokens.md), а не из собственных переменных `--day-picker-*`.

## Переменные уровня частей

### Корень

Корень отвечает в первую очередь за поведение, а не за внешний вид. Он согласует математику дат, режим выбора и видимый период.

У корня есть `data-size` и `data-variant`. Для каждого размера он задаёт `--grid-item-size`, `--grid-item-font-size` и `--grid-item-line-height`, а для каждого варианта — `--grid-item-selected-color` и `--grid-item-selected-background-color` с `-hover` и `-active`; элементы наследуют их, если у них нет своих `size` или `variant`.

### Раскладка / содержимое скроллера

Визуальная раскладка определяется составными частями сетки и скроллера, а не отдельным модулем стилей корня.

Внешний вид ячейки дня определяется `GridItem` и общими частями календаря.

## Атрибуты дней

Кроме `aria-selected`, `aria-disabled` и `data-range` от `Grid`, у ячеек дней есть два собственных атрибута:

- `data-outside-month` — день другого месяца, показанный `includeOverflowDays`. Встроенный вид приглушает его через `opacity: var(--disabled-opacity)`, пока он не выбран; наведение и курсор у него как у любого дня.
- `data-empty` — пустая ячейка вокруг месяца без `includeOverflowDays`. Встроенный вид отключает для неё события указателя, поэтому у неё нет состояния наведения.

Когда диапазон или неделя продолжаются в другом месяце, пустые ячейки строки, где они переходят границу, получают `data-range="between"`, и полоса тянется до конца строки (а в следующем месяце — от её начала), а не обрывается на последнем дне. С `includeOverflowDays` дни других месяцев внутри диапазона — выбранные дни со своим `data-range`.

```css
.my-day-picker [data-outside-month]:not([aria-selected='true']) {
  color: var(--label-tertiary);
  opacity: 1;
}
```

## Взаимодействие состояний и вариантов

- Вид выбранного, отключённого и активного состояний в основном задают нижележащие примитивы выбора.
- Смена периода влияет на отрендеренное содержимое сетки, а не на отдельный слой токенов стилей.
- Собственный рендер элементов должен сохранять видимые признаки выбранных, недоступных и находящихся вне периода дней.

## Примеры

### Размер и вариант

`size` задаёт размер ячеек и шрифта, `variant` — вид выбранного дня: `secondary` (по умолчанию) и `primary` рядом. Оба — пропсы корня, а не CSS-переменные.

<!-- example: day-picker/size-and-variant.tsx -->
```tsx
import { DayPicker, DayPickerCell, DayPickerLayout } from '@vega-ui/react';

export default function SizeAndVariant() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-16)', alignItems: 'start' }}>
      <DayPicker aria-label='Secondary, extra small' locale='en-US' defaultValue='2026-11-18'>
        <DayPickerLayout>
          <DayPickerCell />
        </DayPickerLayout>
      </DayPicker>
      <DayPicker aria-label='Primary, medium' locale='en-US' size='md' variant='primary' defaultValue='2026-11-18'>
        <DayPickerLayout>
          <DayPickerCell />
        </DayPickerLayout>
      </DayPicker>
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- не придумывайте контракт токенов DayPicker, которого нет в исходниках
- не считайте, что корень один отвечает за все стили
