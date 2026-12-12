import { useState } from 'react';
import { Button, ColorArea, ColorAreaInput, ColorAreaThumb, ColorSwatch, Text } from '@vega-ui/react';

const shades = [
  { name: 'Soft', value: '#8db0eb' },
  { name: 'Brand', value: '#3b82f6' },
  { name: 'Deep', value: '#10469e' },
];

export default function ShadeOfTheBrandColor() {
  const [shade, setShade] = useState('#3b82f6');

  return (
    <div role='group' aria-labelledby='chart-shade' style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
      <Text id='chart-shade' textStyle='label' style={{ fontWeight: 600 }}>Chart series shade</Text>
      <ColorArea value={shade} onChangeValue={setShade} style={{ width: '100%' }}>
        <ColorAreaThumb />
        <ColorAreaInput axis='x' aria-label='Saturation' />
        <ColorAreaInput axis='y' aria-label='Brightness' />
      </ColorArea>
      <div role='group' aria-label='Shade presets' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-3)' }}>
        {shades.map(({ name, value }) => (
          <Button key={name} size='sm' variant='secondary' appearance='ghost' onClick={() => setShade(value)}>
            {name}
          </Button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
        <ColorSwatch size='xs' color={shade} />
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          Value: <code>{shade}</code>
        </Text>
      </div>
    </div>
  );
}
