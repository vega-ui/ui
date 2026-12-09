# KbdShortcut: стилизация

## Обзор

`KbdShortcut` рисует одну плашку на всё сочетание — такую же, как у отдельного [Kbd](../kbd/styling.md), — и превращает `Kbd` внутри в простые символы.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--fills-secondary` | корень | фон плашки |
| `--label-secondary` | сопоставление `--t-color` | цвет текста клавиш |
| `--br-ratio` | корень | радиус скругления относительно высоты строки |

## Переменные частей

### Корень

Корень задаёт:

- `background-color: var(--fills-secondary)`, `padding-inline: .35em` и `border-radius: calc(1lh * var(--br-ratio))`
- `--t-color: var(--label-secondary)` для цвета текста
- `display: inline-flex` с промежутком `0.2em` и `white-space: nowrap`

### Дочерние `kbd`

`Kbd` внутри теряют фон, отступы, скругление и минимальную ширину и берут размер шрифта и высоту строки `KbdShortcut`.

## Взаимодействие состояний и вариантов

- У `KbdShortcut` нет вариантов состояния.
- `size` меняет плашку и клавиши вместе.

## Примеры

### Размер внутри окружающего текста

У `KbdShortcut` свой `size`, по умолчанию 3, и размер окружающего текста он не наследует. Передавайте тот же `size`, что у окружающего `Text` или `Heading`.

<!-- example: kbd-shortcut/sizes.tsx -->
```tsx
import { Heading, Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text size={2}>
        Default size inside small text:{' '}
        <KbdShortcut>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Text>
      <Text size={2}>
        Matched to the text:{' '}
        <KbdShortcut size={2}>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Text>
      <Heading as='h3' size={6}>
        Save with{' '}
        <KbdShortcut size={6}>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Heading>
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- фон так, что плашка сливается с поверхностью вокруг
- `white-space` или `display`, из-за чего сочетание разрывается на строки
