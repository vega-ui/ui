# MonthPicker: стилизация

## Обзор

У `MonthPicker` нет большого собственного CSS-контракта корня. Бо́льшая часть внешнего вида унаследована от базовых примитивов пикера и сетки, а также от частей раскладки, которые рендерятся внутри корня.

## Публичные CSS-переменные

В текущей реализации нет значимых публичных CSS-переменных, специфичных для MonthPicker.

Глобальная семантика цветов и поверхностей должна приходить из [тем](../../styling/themes.md), а не из собственных переменных MonthPicker.

## Переменные частей

### Корень

Корень отвечает за поведение и нейтрален к раскладке. Он владеет состоянием выбора месяца, а не отдельным слоем стилей.

У корня есть `data-size` и `data-variant`. Для каждого размера он задаёт `--grid-item-size`, `--grid-item-font-size` и `--grid-item-line-height`, а для каждого варианта — `--grid-item-selected-color` и `--grid-item-selected-background-color` с `-hover` и `-active`; элементы наследуют их, если у них нет своих `size` или `variant`.

### Раскладка

Визуальное расположение месяцев задают составные части строк и элементов сетки, а также форматирование по локали.

## Взаимодействие состояний и вариантов

- Стили выбора, отключения и активного состояния приходят из базовых примитивов пикера.
- Форма сетки меняется пропом раскладки `cols`, а не отдельными CSS-переменными.

## Примеры

### Размер и вариант

`size` задаёт размер ячеек и шрифта, `variant` — вид выбранного месяца; форму сетки задают `cols` и `format` раскладки. Всё это пропсы, а не CSS-переменные.

<!-- example: month-picker/size-and-variant.tsx -->
```tsx
import { MonthPicker, MonthPickerCell, MonthPickerLayout } from '@vega-ui/react';

export default function SizeAndVariant() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-16)', width: '100%' }}>
      <MonthPicker aria-label='Secondary, extra small' locale='en-US' defaultValue='2026-05-01' style={{ width: '100%' }}>
        <MonthPickerLayout cols={4} format='short'>
          <MonthPickerCell />
        </MonthPickerLayout>
      </MonthPicker>
      <MonthPicker aria-label='Primary, medium' locale='en-US' size='md' variant='primary' defaultValue='2026-05-01' style={{ width: '100%' }}>
        <MonthPickerLayout cols={3}>
          <MonthPickerCell />
        </MonthPickerLayout>
      </MonthPicker>
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- не описывайте CSS API MonthPicker, которого нет в исходном коде
- не считайте пропсы раскладки дизайн-токенами
