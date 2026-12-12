# Skeleton Patterns

## Wrap The Real Content

When to use:

- the component that shows the data is already on the page

Composition notes:

- wrap the text inside `Heading` or `Text`, and controls with `asChild`
- render placeholder text of a similar length while there is no data

Trade-offs:

- the placeholder always matches the final layout
- every piece that waits for data needs its own `Skeleton`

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

## Placeholder Rows For A List

When to use:

- a list or a table is loading and the number of rows is unknown

Composition notes:

- render a few rows with the real row markup and placeholder text
- mark the list with `aria-busy`

Trade-offs:

- the page does not jump when the data arrives
- the number of placeholder rows is a guess; keep it small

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

## Free Shape For Content Without A Component

When to use:

- something has no element yet, like an image or a chart that renders after it loads

Composition notes:

- leave `Skeleton` empty and give it a size with `style` or `className`
- set `display: block` when it should fill a column

Trade-offs:

- works for any shape
- the size is yours to keep in sync with the final content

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
