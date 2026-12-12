# Code: стилизация

## Обзор

`Code` добавляет компактную встроенную подложку поверх общей модели `Text`.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--code-font-family` | корень | семейство шрифтов встроенного кода |
| `--fills-secondary` | корень | заливка фона |
| `--label-secondary` | `color` | цвет текста кода |

## Переменные частей

### Корень

Корень задаёт:

- запасной моноширинный шрифт через `--code-font-family`
- `background-color: var(--fills-secondary)`
- `color: var(--label-secondary)` для цвета текста

## Взаимодействие состояний и вариантов

- `Code` не определяет собственных вариантов состояния.
- Внешний вид меняется в основном за счёт стилей текста `Text` и глобальных токенов темы.

## Примеры

### Размер внутри окружающего текста

Без `textStyle` `Code` берёт размер окружающего текста. Передавайте `textStyle`, только чтобы задать другой стиль текста.

<!-- example: code/inline-code-token.tsx -->
```tsx
import { Code, Heading, Text } from '@vega-ui/react';

export default function InlineCodeToken() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text textStyle='body-sm'>
        Default size inside small text: <Code>workspace_slug</Code>
      </Text>
      <Text textStyle='body-sm'>
        Matched to the text: <Code textStyle='body-sm'>workspace_slug</Code>
      </Text>
      <Heading as='h3' textStyle='heading-sm'>
        The <Code textStyle='heading-sm'>useListbox</Code> hook
      </Heading>
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- не убирайте семантику кода, оставляя только оформление плашки
- не используйте низкоконтрастные сочетания фона и текста
- не навязывайте блочную раскладку для длинных фрагментов — переходите на полноценный компонент блока кода
