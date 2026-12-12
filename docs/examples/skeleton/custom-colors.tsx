import { Skeleton, Text } from '@vega-ui/react';
import type { CSSProperties } from 'react';

const softer = {
  width: 200,
  height: 16,
  '--skeleton-color': 'var(--fills-secondary)',
  '--skeleton-pulse-color': 'var(--fills-tertiary)',
} as CSSProperties;

const pill = {
  width: 120,
  height: 24,
  '--skeleton-radius': 'var(--radius-8)',
} as CSSProperties;

const circle = {
  width: 40,
  height: 40,
  '--skeleton-radius': '50%',
} as CSSProperties;

export default function CustomColors() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 'var(--spacing-8) var(--spacing-10)' }}>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Default</Text>
      <Skeleton style={{ width: 200, height: 16 }} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Softer</Text>
      <Skeleton style={softer} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Pill</Text>
      <Skeleton style={pill} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Circle</Text>
      <Skeleton style={circle} />
    </div>
  );
}
