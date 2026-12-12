import type { CSSProperties } from 'react';
import { ColorSwatch, Text } from '@vega-ui/react';

const overlays = [
  { name: 'Selection', value: '#007aff40' },
  { name: 'Highlight', value: '#ffcc0066' },
  { name: 'Success', value: '#34c75933' },
  { name: 'Danger', value: '#ff3b3033' },
];

export default function TranslucentOverlays() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      {overlays.map((overlay) => (
        <figure key={overlay.name} style={{ display: 'grid', justifyItems: 'center', gap: 'var(--spacing-3)', margin: 0 }}>
          <ColorSwatch color={overlay.value} size='xl' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
          <figcaption style={{ display: 'grid', justifyItems: 'center' }}>
            <Text textStyle='label'>{overlay.name}</Text>
            <Text textStyle='caption' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{overlay.value}</Text>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
