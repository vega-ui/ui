# Skeleton: анатомия

## Обзор

`Skeleton` — примитив из одной части. Это `<span>` или, с `asChild`, обёрнутый элемент; пока `loading` равен true, он закрашивает этот элемент и прячет его содержимое.

## Обязательные части

### `Skeleton`

Обязательная. Отвечает за заливку заглушки, `inert`, `aria-hidden` и `data-loading` во время загрузки.

## Необязательные части

Экспортируемых дочерних частей нет. Содержимое внутри — ваше: текст или, с `asChild`, один элемент.

## Порядок композиции

1. элемент, который задаёт типографику, например `Heading` или `Text`
2. `Skeleton`
3. текст, который ждёт данных

С `asChild` `Skeleton` идёт первым, а контрол — внутри него.

## Корректные паттерны композиции

Текст лежит внутри `Skeleton`, а `Skeleton` — внутри типографического элемента, поэтому полоса берёт размер настоящего текста.

<!-- example: skeleton/basic-usage.tsx -->
```tsx
import { Heading, Skeleton, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
      <Heading as='h3' textStyle='title'>
        <Skeleton>Design system</Skeleton>
      </Heading>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        <Skeleton>Updated 2 hours ago by Dana Whitfield</Skeleton>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Некорректные паттерны композиции

### Пустые блоки, копирующие компонент

Серый прямоугольник размером с кнопку рядом с настоящей кнопкой, которую вы отрисуете позже, дублирует раскладку и со временем от неё расходится. Оберните сам `Button` через `asChild`.

### `Skeleton` вокруг блочного элемента

`<span>` вокруг `<div>` или `<p>` — невалидный HTML. Поставьте `Skeleton` внутрь абзаца или используйте `asChild` на блоке.
