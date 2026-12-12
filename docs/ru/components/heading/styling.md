# Heading: стилизация

## Обзор

`Heading` берёт стиль текста темы: по умолчанию стиль своего уровня или стиль из `textStyle`. См. [Стили текста](../../styling/typography.md#стили-текста).

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--heading-font-family` | стили `title-*`, `heading-*` и `display` | семейство шрифтов заголовка |
| `--text-color` | наследуется от класса темы | цвет заголовка по умолчанию |
| `--text-<style>-font-size`, `--text-<style>-line-height`, `--text-<style>-font-weight`, `--text-<style>-letter-spacing` | `[data-text-style]` | значения каждого стиля текста |

## Переменные уровня частей

### Корень

Корень использует:

- токены своего стиля
- унаследованный `color`: `.light` и `.dark` задают его как `--text-color`

## Взаимодействие состояний и вариантов

- стиль по умолчанию зависит от уровня: `heading` для `h1`, `heading-sm` для `h2`, `title-lg` для `h3`, `title` для `h4`, `title-sm` для `h5` и `h6`
- `textStyle` заменяет его; семантический уровень остаётся за `as`
- `font-weight` на заголовке переопределяет насыщенность его стиля

## Примеры

### Насыщенность шрифта

Стиль `fontWeight` переопределяет насыщенность стиля заголовка для одного заголовка, а размер и межстрочный интервал остаются от стиля.

<!-- example: heading/emphasized-section-title.tsx -->
```tsx
import { Heading } from '@vega-ui/react';

export default function EmphasizedSectionTitle() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 400 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 500 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 700 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 900 }}>Access control</Heading>
    </div>
  );
}
```
<!-- /example -->

## Чего не переопределять

- не используйте произвольные размеры шрифта вне стилей текста
- не передавайте иерархию заголовков одним только цветом
