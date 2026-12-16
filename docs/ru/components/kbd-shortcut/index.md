# KbdShortcut

## Профиль документа

`primitive`

## Кратко

`KbdShortcut` показывает клавиши, которые нажимают вместе, на одной плашке. Он рендерит семантический `<kbd>` по контракту `Text` вокруг [Kbd](../kbd/) на каждую клавишу, превращает эти клавиши в простые символы и задаёт их размер, поэтому `⇧ ⌘ N` читается как одно сочетание, как в меню macOS.

## Импорт

```tsx
import { Kbd, KbdShortcut, type KbdShortcutProps } from '@vega-ui/react';
```

## Экспортируемые типы

- `KbdShortcutProps`

## Базовое использование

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

## Варианты

- Типографика: `textStyle`, применяется к клавишам внутри; без него — размер окружающего текста
- Разделители: текст вроде `+` между `Kbd` или без разделителей

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Паттерны](./patterns.md)
- [Решение проблем](./troubleshooting.md)
- [Kbd](../kbd/)

## Пограничные случаи

- Сочетание никогда не переносится: длинное сочетание в узкой колонке выходит за её край.
- В тексте справа налево клавиши идут в том же порядке, что и слева направо, как в системных меню на арабском и иврите: `Shift + Enter` остаётся `Shift + Enter`.
- Стиль текста `KbdShortcut` задаёт размер всех клавиш внутри, а стили `Kbd` не учитываются.
- `KbdShortcut` ничего не делает при нажатии клавиш. Обрабатывайте сочетание в приложении и указывайте его в `aria-keyshortcuts` контрола, который оно запускает.

## Типичные ошибки

- Всё сочетание одной строкой. Положите внутрь по `Kbd` на клавишу.
- Клавиши во внешнем `Kbd` вместо `KbdShortcut` — получается плашка на плашке.
- Сочетание, которое скринридер слышит дважды: если у контрола уже есть `aria-keyshortcuts`, пометьте видимый `KbdShortcut` атрибутом `aria-hidden`.
