# Skeleton: паттерны

## Обернуть настоящее содержимое

Когда использовать:

- компонент, который показывает данные, уже есть на странице

Заметки о композиции:

- оборачивайте текст внутри `Heading` или `Text`, а контролы — через `asChild`
- пока данных нет, показывайте текст-заглушку похожей длины

Компромиссы:

- заглушка всегда совпадает с итоговой раскладкой
- каждой части, которая ждёт данных, нужен свой `Skeleton`

<!-- example: skeleton/profile-card.tsx -->
```tsx
import { Avatar, AvatarFallback, Button, Card, Heading, Skeleton, Text } from '@vega-ui/react';
import { useState, type CSSProperties } from 'react';

const round = { '--skeleton-radius': '50%' } as CSSProperties;

export default function ProfileCard() {
  const [loading, setLoading] = useState(true);

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Button size='sm' variant='secondary' appearance='transparent' onClick={() => setLoading(!loading)}>
        {loading ? 'Show content' : 'Show placeholder'}
      </Button>
      <Card aria-busy={loading} style={{ width: '100%', gap: 'var(--spacing-8)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <Skeleton asChild loading={loading} style={round}>
            <Avatar size='lg'>
              <AvatarFallback>DW</AvatarFallback>
            </Avatar>
          </Skeleton>
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Heading as='h3' textStyle='title'>
              <Skeleton loading={loading}>Dana Whitfield</Skeleton>
            </Heading>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
              <Skeleton loading={loading}>Product designer</Skeleton>
            </Text>
          </div>
        </div>
        <Text asChild textStyle='body'>
          <p style={{ margin: 0 }}>
            <Skeleton loading={loading}>
              Works on the design system and the onboarding flow. Usually answers within a day.
            </Skeleton>
          </p>
        </Text>
      </Card>
    </div>
  );
}
```
<!-- /example -->

## Строки-заглушки для списка

Когда использовать:

- загружается список или таблица, а число строк неизвестно

Заметки о композиции:

- отрисуйте несколько строк настоящей разметкой с текстом-заглушкой
- пометьте список через `aria-busy`

Компромиссы:

- страница не прыгает, когда приходят данные
- число строк-заглушек — догадка; держите его небольшим

<!-- example: skeleton/list-rows.tsx -->
```tsx
import { Avatar, AvatarFallback, Badge, Heading, Skeleton, Text } from '@vega-ui/react';
import type { CSSProperties } from 'react';

const round = { '--skeleton-radius': '50%' } as CSSProperties;

const placeholderRows = ['first', 'second', 'third', 'fourth'];

export default function ListRows() {
  return (
    <section aria-labelledby='projects-title' aria-busy='true' style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 420 }}>
      <Heading as='h3' textStyle='title' id='projects-title'>Projects</Heading>
      <ul style={{ display: 'grid', margin: 0, padding: 0, listStyle: 'none' }}>
        {placeholderRows.map((row, index) => (
          <li
            key={row}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--spacing-6)',
              paddingBlock: 'var(--spacing-6)',
              borderBlockStart: index === 0 ? 'none' : '1px solid var(--separator-opaque)',
            }}
          >
            <Skeleton asChild style={round}>
              <Avatar size='sm'>
                <AvatarFallback>PN</AvatarFallback>
              </Avatar>
            </Skeleton>
            <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
              <Text textStyle='body'>
                <Skeleton>Project name</Skeleton>
              </Text>
              <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
                <Skeleton>Owner · updated today</Skeleton>
              </Text>
            </div>
            <Skeleton asChild>
              <Badge>Active</Badge>
            </Skeleton>
          </li>
        ))}
      </ul>
    </section>
  );
}
```
<!-- /example -->

## Свободная форма для содержимого без компонента

Когда использовать:

- у чего-то ещё нет элемента, например у картинки или графика, который отрисуется после загрузки

Заметки о композиции:

- оставьте `Skeleton` пустым и задайте размер через `style` или `className`
- задайте `display: block`, если он должен занять всю ширину колонки

Компромиссы:

- подходит для любой формы
- размер нужно самим держать в согласии с итоговым содержимым

<!-- example: skeleton/free-shapes.tsx -->
```tsx
import { Card, Heading, Skeleton, Text } from '@vega-ui/react';
import type { CSSProperties } from 'react';

const cover = {
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 9',
  '--skeleton-radius': 'var(--radius-3)',
} as CSSProperties;

export default function FreeShapes() {
  return (
    <Card aria-busy='true' style={{ width: '100%', maxWidth: 360, gap: 'var(--spacing-6)' }}>
      <Skeleton style={cover} />
      <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
        <Heading as='h3' textStyle='title'>
          <Skeleton>Quarterly report</Skeleton>
        </Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
          <Skeleton>12 pages · PDF</Skeleton>
        </Text>
      </div>
    </Card>
  );
}
```
<!-- /example -->
