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
