# Text: стилизация

## Обзор

`Text` наследует цвет, шрифт, размер, межстрочный интервал и насыщенность, как нативный `<span>`. `textStyle` вместо этого выбирает один из стилей текста темы; см. [Стили текста](../../styling/typography.md#стили-текста).

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--text-color` | наследуется от класса темы | читаемый цвет текста по умолчанию |
| `--font-family` | наследуется от класса темы | семейство шрифтов основного текста |
| `--text-<style>-font-size`, `--text-<style>-line-height`, `--text-<style>-font-weight`, `--text-<style>-letter-spacing` | `[data-text-style]` | значения каждого стиля текста |

## Переменные уровня частей

### Корень

Корень использует:

- унаследованные `color`, `font-family`, `font-size` и `line-height`: `.light` и `.dark` задают их как `--text-color`, `--font-family` и стиль `body`
- токены своего стиля, если задан `textStyle`

## Взаимодействие состояний и вариантов

- `textStyle` выводится как `data-text-style`; тема стилизует его с нулевой специфичностью, поэтому класс на `Text` побеждает
- без `textStyle` текст сохраняет размер, межстрочный интервал и насыщенность родителя
- у `Text` нет отдельных вариантов ошибки или отключения; обычно их выражают переопределением цвета

## Примеры

### Локальное переопределение цвета

`Text` наследует `color`: заданный на обёртке, он перекрашивает все `Text` внутри, а отдельный `Text` может переопределить его снова.

<!-- example: text/local-color-override.tsx -->
```tsx
import { Text } from '@vega-ui/react';

export default function LocalColorOverride() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%' }}>
      <Text textStyle='body'>Starter plan, billed monthly</Text>
      <div style={{ display: 'grid', gap: 'var(--spacing-1)', color: 'var(--label-secondary)' }}>
        <Text textStyle='body-sm'>Renews on April 1</Text>
        <Text textStyle='body-sm'>Visa ending in 4242</Text>
        <Text textStyle='body-sm' style={{ color: 'var(--color-error)' }}>
          Card expires this month
        </Text>
      </div>
    </div>
  );
}
```
<!-- /example -->

### Стили текста

Вводный абзац, основной текст и мелкий шрифт используют стили `body-lg`, `body` и `caption`, а не произвольные размеры шрифта, поэтому межстрочные интервалы остаются согласованными.

<!-- example: text/larger-body-copy.tsx -->
```tsx
import { Text } from '@vega-ui/react';

export default function LargerBodyCopy() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: '60ch' }}>
      <Text asChild textStyle='body-lg'>
        <p>Ship design changes to every product from one set of tokens.</p>
      </Text>
      <Text asChild textStyle='body'>
        <p>Update a color or radius once and every app that uses the theme picks it up on the next build.</p>
      </Text>
      <Text asChild textStyle='caption' style={{ color: 'var(--label-tertiary)', marginBlockStart: 'var(--spacing-2)' }}>
        <p>Prices exclude VAT. Annual plans are billed upfront.</p>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- не обходите стили текста произвольными жёстко заданными размерами шрифта
- не делайте основной текст по умолчанию цветом, похожим на placeholder
