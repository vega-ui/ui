# Kbd: стилизация

## Обзор

`Kbd` рисует небольшую плашку поверх общей модели `Text` с той же заливкой, что у `Code`.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--fills-secondary` | корень | фон плашки |
| `--label-secondary` | `color` | цвет текста клавиши |
| `--br-ratio` | корень | радиус скругления относительно высоты строки |

## Переменные частей

### Корень

Корень задаёт:

- `background-color: var(--fills-secondary)` без рамки
- `color: var(--label-secondary)` для цвета текста
- `padding-inline: .35em` и `border-radius: calc(1lh * var(--br-ratio))`
- `min-inline-size: 1lh`, чтобы плашка с одним символом была квадратной
- `white-space: nowrap`, чтобы клавиша не разрывалась

Внутри [KbdShortcut](../kbd-shortcut/styling.md) `Kbd` теряет плашку и берёт размер сочетания.

## Взаимодействие состояний и вариантов

- У `Kbd` нет вариантов состояния.
- `textStyle` меняет пропорции плашки вместе с текстом: отступы и радиус заданы относительно шрифта.

## Примеры

### Размер внутри окружающего текста

Без `textStyle` `Kbd` берёт размер окружающего текста. Передавайте `textStyle`, только чтобы задать другой стиль текста.

<!-- example: kbd/sizes.tsx -->
```tsx
import { Heading, Kbd, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text textStyle='body-sm'>
        Default size inside small text: <Kbd>Esc</Kbd>
      </Text>
      <Text textStyle='body-sm'>
        Matched to the text: <Kbd textStyle='body-sm'>Esc</Kbd>
      </Text>
      <Heading as='h3' textStyle='heading-sm'>
        Press <Kbd textStyle='heading-sm'>Tab</Kbd> to move on
      </Heading>
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- фон так, что плашка сливается с поверхностью вокруг
- `white-space`, из-за чего название клавиши переносится на другую строку
- цвет текста на менее контрастный, чем у окружающего текста
