# Skeleton

## Профиль документа

`primitive`

## Кратко

`Skeleton` закрывает содержимое, которое ещё загружается, заглушкой той же формы. Он оборачивает настоящее содержимое — так SwiftUI скрывает вид при загрузке: текст, аватар, поле и кнопка уже на своих местах, а `Skeleton` только закрашивает их, пока `loading` равен true. Готовых форм нет; пустой `Skeleton` — это `<span>`, размер которого вы задаёте сами для содержимого, которого ещё нет.

## Импорт

```tsx
import { Skeleton, type SkeletonProps } from '@vega-ui/react';
```

## Экспортируемые типы

- `SkeletonProps`

## Базовое использование

<!-- example: skeleton/basic-usage.tsx -->
```tsx
import { Heading, Skeleton, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
      <Heading as='h3' textStyle='title'>
        <Skeleton>Design system</Skeleton>
      </Heading>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        <Skeleton>Updated 2 hours ago by Dana Whitfield</Skeleton>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Варианты

- Текст в строке: `<span>` вокруг текста; у каждой строки своя полоса
- Форма контрола: `asChild` на `Button`, `Avatar`, `TextField`, `Badge` или `Card`, чтобы заглушка в точности повторяла форму контрола
- Свободная форма: пустой `Skeleton` с размером из `style` или `className`
- Круг: `--skeleton-radius: 50%` для аватара

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Паттерны](./patterns.md)
- [Решение проблем](./troubleshooting.md)

## Пограничные случаи

- `loading` по умолчанию равен `true`. Когда он `false`, `Skeleton` ничего не добавляет: содержимое показывается как есть, DOM не меняется, и ничего не монтируется заново.
- Заглушка появляется примерно через 300 мс с коротким проявлением, поэтому быстрая загрузка не мигает. До этого момента содержимое уже скрыто.
- При `prefers-reduced-motion` пульсация отключается, заливка остаётся.
- Во время загрузки элемент `inert` и `aria-hidden`, поэтому загружающийся контрол нельзя ни сфокусировать, ни нажать.

## Типичные ошибки

- Фальшивая раскладка из пустых блоков там, где можно обернуть настоящий компонент. Оборачивайте сам заголовок, аватар или поле.
- Загружающаяся область без `aria-busy`. `Skeleton` ничего не объявляет; пометьте область через `aria-busy={loading}`.
- Вся страница в одном `Skeleton`. Он закрашивает один блок; оборачивайте те части, которые ждут данных.
