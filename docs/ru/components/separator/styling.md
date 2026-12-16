# Separator: стилизация

## Обзор

У `Separator` очень маленький контракт стилизации, который определяется ориентацией и одним общим токеном цвета.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--color-gray-accent-200` | корень | цвет разделителя |

## Переменные уровня частей

### Корень

По умолчанию корень — горизонтальная линия на всю ширину; размеры переключаются в зависимости от `data-orientation`, который равен `horizontal` или `vertical`. CSS библиотеки также сбрасывает браузерные рамку и отступы `<hr>`.

## Взаимодействие состояний и вариантов

- `horizontal` высотой `1px` и заполняет строку, как нативный `<hr>`, поэтому отступы укорачивают линию, а не выталкивают её за контейнер
- `vertical` шириной `1px` и растягивается на высоту своей flex- или grid-строки через `align-self: stretch`; явная `height` делает его короче
- локальных вариантов состояния у компонента нет

## Примеры

### Разделитель списка с отступом

Цвет линии переопределён через `background` и токен `--separator-non-opaque`, а `marginInlineStart` начинает линию после аватара, как в нативных списках. Разделители декоративные, поэтому скрыты через `aria-hidden`.

<!-- example: separator/subtle-horizontal-divider.tsx -->
```tsx
import { Separator, Text } from '@vega-ui/react';
import { Fragment } from 'react';

const contacts = ['Alicia Gómez', 'Ben Carter', 'Chen Wei', 'Dana Novak'];

export default function SubtleHorizontalDivider() {
  return (
    <div style={{ display: 'grid', width: '100%' }}>
      {contacts.map((name, index) => (
        <Fragment key={name}>
          {index > 0 && (
            <Separator
              aria-hidden
              style={{ marginInlineStart: 'var(--spacing-24)', background: 'var(--separator-non-opaque)' }}
            />
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)', paddingBlock: 'var(--spacing-5)' }}>
            <div
              aria-hidden
              style={{ width: 'var(--spacing-18)', height: 'var(--spacing-18)', flexShrink: 0, borderRadius: '50%', background: 'var(--fills-secondary)' }}
            />
            <Text textStyle='body'>{name}</Text>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
```
<!-- /example -->

### Короткий вертикальный разделитель

В строке с выравниванием по центру явная `height` задаёт вертикальному разделителю фиксированную длину короче строки текста.

<!-- example: separator/vertical-toolbar-divider.tsx -->
```tsx
import { Separator, Text } from '@vega-ui/react';

export default function VerticalToolbarDivider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Edited 2 hours ago</Text>
      <Separator orientation='vertical' style={{ height: 'var(--spacing-6)' }} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>3 comments</Text>
      <Separator orientation='vertical' style={{ height: 'var(--spacing-6)' }} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Shared with team</Text>
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- не рассчитывайте, что разделитель сам создаст отступы
- не используйте декоративный разделитель там, где нужна семантическая группировка
