# Link: стилизация

## Обзор

Стилизация `Link` сосредоточена в одной текстовой поверхности: цвет, подчёркивание, отступ подчёркивания и поведение фокуса.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--link-color` | `Link` | Цвет текста в покое, по умолчанию `--color-primary-500`. |
| `--link-hover-color` | `Link` | Цвет текста и подчёркивания при наведении, по умолчанию `--color-primary-600`; он не следует за `--link-color`, поэтому задавайте обе. |
| `--link-decoration-color` | `Link` | Цвет подчёркивания в покое, по умолчанию `--link-color`. |
| `--focus-color` | `Link` | Цвет обводки фокуса. |
| `--transition-state-delay` | `Link` | Тайминг перехода при наведении и фокусе. |

## Переменные уровня частей

- `Link`: отвечает за цвет, подчёркивание, отступ подчёркивания, стили наведения и фокуса.

## Взаимодействие состояний и вариантов

- Наведение меняет цвет и отступ подчёркивания.
- `focus-visible` добавляет обводку.
- `asChild` сохраняет ту же стилизацию, передавая рендер дочернему компоненту.

## Примеры

Задавайте переменные `--link-*`, а не `color`: инлайновый `color` фиксирует один цвет во всех состояниях, включая наведение. Здесь ссылки в подвале приглушены в покое, темнеют при наведении, а смещение подчёркивания по-прежнему анимируется.

<!-- example: link/css-overrides.tsx -->
```tsx
import type { CSSProperties } from 'react';
import { Link } from '@vega-ui/react';

const muted = {
  '--link-color': 'var(--label-secondary)',
  '--link-hover-color': 'var(--label-primary)',
  '--link-decoration-color': 'var(--separator-opaque)',
} as CSSProperties;

export default function CssOverrides() {
  return (
    <footer style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-4) var(--spacing-10)', fontSize: 'var(--font-size-2)' }}>
      <span style={{ color: 'var(--label-secondary)' }}>© 2025 Acme Inc.</span>
      <Link href='/legal/terms' style={muted}>Terms</Link>
      <Link href='/legal/privacy' style={muted}>Privacy</Link>
      <Link href='/status' style={muted}>Status</Link>
    </footer>
  );
}
```
<!-- /example -->

## Что не переопределять

- Не убирайте видимость фокуса без замены.
- Не подавляйте подчёркивание или отклик на наведение настолько, что элемент перестаёт восприниматься как ссылка.
- Не используйте стилизацию ссылки как замену семантике кнопки.
