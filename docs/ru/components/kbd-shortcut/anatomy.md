# KbdShortcut: анатомия

## Обзор

`KbdShortcut` — примитив из одной части, который оборачивает [Kbd](../kbd/). Вместе они следуют спецификации HTML для сочетания клавиш: по `<kbd>` на клавишу внутри внешнего `<kbd>`.

## Обязательные части

### `KbdShortcut`

Обязательная. Отвечает за внешний `<kbd>`, рисует плашку и задаёт размер клавиш.

### `Kbd`

Обязательная внутри. По одному на клавишу; внутри `KbdShortcut` это простой символ.

## Необязательные части

Текстовые разделители вроде `+` между клавишами.

## Порядок композиции

1. `KbdShortcut`
2. `Kbd`, по одному на клавишу
3. необязательные разделители между `Kbd`

## Корректные паттерны композиции

<!-- example: kbd-shortcut/basic-usage.tsx -->
```tsx
import { Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild textStyle='body-sm'>
      <p>
        Show all commands with{' '}
        <KbdShortcut textStyle='body-sm'>
          <Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd>+<Kbd>P</Kbd>
        </KbdShortcut>
        .
      </p>
    </Text>
  );
}
```
<!-- /example -->

## Некорректные паттерны композиции

### Клавиши обычным текстом

В `<KbdShortcut>Ctrl+Shift+P</KbdShortcut>` нет клавиш. Оберните каждую клавишу в свой `Kbd`.

### Клавиши, которые нажимают по очереди

Последовательность вроде `G`, затем `P` — не сочетание. Поставьте `Kbd` рядом без `KbdShortcut`.
