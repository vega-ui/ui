# Kbd: паттерны

## Клавиша в тексте инструкции

Когда использовать:

- предложение подсказывает, какую клавишу нажать

Заметки о композиции:

- оборачивайте в `Kbd` только название клавиши
- не задавайте `textStyle`, чтобы клавиша совпадала с окружающим текстом

Компромиссы:

- клавишу легко найти взглядом в абзаце
- если клавиш в тексте много подряд, они превращаются в визуальный шум

<!-- example: kbd/basic-usage.tsx -->
```tsx
import { Kbd, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild textStyle='body'>
      <p>
        Press <Kbd>Esc</Kbd> to close the panel without saving.
      </p>
    </Text>
  );
}
```
<!-- /example -->

## Отдельные плашки

Когда использовать:

- важна каждая клавиша: последовательность вроде `G`, затем `P`, или справка по клавиатуре, где речь об отдельных клавишах

Заметки о композиции:

- по одному `Kbd` на клавишу, через пробел
- последовательность естественно читается со словом между клавишами, например «затем»
- для клавиш, которые нажимают вместе, используйте [KbdShortcut](../kbd-shortcut/patterns.md)

Компромиссы:

- каждая клавиша заметна сама по себе
- в конце строки клавиши могут разойтись по разным строкам

<!-- example: kbd/sibling-keys.tsx -->
```tsx
import { Kbd, Text } from '@vega-ui/react';

export default function SiblingKeys() {
  return (
    <Text asChild textStyle='body'>
      <p style={{ maxWidth: '60ch' }}>
        Press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> to open the command menu, or <Kbd>G</Kbd> then <Kbd>P</Kbd> to go to
        your projects.
      </p>
    </Text>
  );
}
```
<!-- /example -->
