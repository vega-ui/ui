# Kbd: стилизация

## Обзор

`Kbd` рисует небольшую плашку поверх общей модели `Text` с той же заливкой, что у `Code`.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--fills-secondary` | корень | фон плашки |
| `--label-secondary` | сопоставление `--t-color` | цвет текста клавиши |
| `--br-ratio` | корень | радиус скругления относительно высоты строки |

## Переменные частей

### Корень

Корень задаёт:

- `background-color: var(--fills-secondary)` без рамки
- `--t-color: var(--label-secondary)` для цвета текста
- `padding-inline: .35em` и `border-radius: calc(1lh * var(--br-ratio))`
- `min-width: 1lh`, чтобы плашка с одним символом была квадратной
- `white-space: nowrap`, чтобы клавиша не разрывалась

Внутри [KbdShortcut](../kbd-shortcut/styling.md) `Kbd` теряет плашку и берёт размер сочетания.

## Взаимодействие состояний и вариантов

- У `Kbd` нет вариантов состояния.
- `size` меняет пропорции плашки вместе с текстом: отступы и радиус заданы относительно шрифта.

## Примеры

### Размер внутри окружающего текста

У `Kbd` свой `size`, по умолчанию 3, и размер окружающего текста он не наследует. Передавайте тот же `size`, что у окружающего `Text` или `Heading`.

<!-- example: kbd/sizes.tsx -->
```tsx
import { Heading, Kbd, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text size={2}>
        Default size inside small text: <Kbd>Esc</Kbd>
      </Text>
      <Text size={2}>
        Matched to the text: <Kbd size={2}>Esc</Kbd>
      </Text>
      <Heading as='h3' size={6}>
        Press <Kbd size={6}>Tab</Kbd> to move on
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
