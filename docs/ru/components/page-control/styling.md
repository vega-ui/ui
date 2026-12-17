# PageControl: стилизация

## Обзор

Стили `PageControl` задаются размерами точек, зависящими от размера компонента, и токенами фона элементов. `PageControlProgress` расширяет ту же модель точек анимацией ширины.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--page-control-item-size` | корень, элементы и прогресс | базовый размер точки; `size` задаёт его на корне через `data-size`, элементы его наследуют |
| `--page-item-background-color` | элементы и прогресс | фон по умолчанию |
| `--page-item-background-color-hover` | элементы | состояние наведения |
| `--page-item-background-color-active` | элементы и прогресс | активное состояние |
| `--duration` | элемент прогресса | длительность анимации |
| `--focus-color` | элементы | контур фокуса |

## Переменные частей

### Корень

Корень задаёт раскладку в строку, промежуток и `touch-action: none`. `size` ставит на корень `data-size`, который задаёт `--page-control-item-size`: 8px для `sm`, 12px для `md`, 16px для `lg`.

### Элемент

`PageControlItem` берёт размеры круглой точки из унаследованной `--page-control-item-size` и задаёт активный фон. `size` на элементе ставит на него `data-size` и перекрывает размер корня.

### Элемент прогресса

`PageControlProgress` расширяется в ширину в активном состоянии и анимирует заливку через псевдоэлемент `::after`.

## Взаимодействие состояний и вариантов

- размер управляет диаметром точки
- активное состояние меняет базовый фон
- элементы прогресса используют `--duration` для управления анимацией заливки

## Примеры

### Крупный индикатор страниц

<!-- example: page-control/large-page-control.tsx -->
```tsx
import { PageControl, PageControlItem } from '@vega-ui/react';

export default function LargePageControl() {
  return (
    <PageControl size='lg' defaultActive={0} aria-label='Onboarding screens'>
      <PageControlItem index={0} aria-label='Welcome' />
      <PageControlItem index={1} aria-label='Connect your calendar' />
      <PageControlItem index={2} aria-label='Invite your team' />
    </PageControl>
  );
}
```
<!-- /example -->

## Чего не переопределять

- не убирайте видимость фокуса у элементов
- не используйте анимацию ширины прогресса, если продукт на самом деле не продвигается со временем
