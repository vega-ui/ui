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
