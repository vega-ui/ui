import { ColorField, ColorFieldInput, ColorSwatch, Label } from '@vega-ui/react';

const tokens = [
  { id: 'token-success', name: 'Success', value: '#16a34a' },
  { id: 'token-warning', name: 'Warning', value: '#d97706' },
  { id: 'token-danger', name: 'Danger', value: '#dc2626' },
];

export default function SwatchWithoutAPicker() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', alignItems: 'center', gap: 'var(--spacing-4) var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      {tokens.map(({ id, name, value }) => (
        <div key={id} style={{ display: 'contents' }}>
          <Label htmlFor={id}>{name}</Label>
          <ColorField size='sm' defaultValue={value}>
            <ColorSwatch size='xs' style={{ marginInlineStart: 'var(--spacing-5)' }} />
            <ColorFieldInput id={id} name={id} placeholder='#rrggbb' />
          </ColorField>
        </div>
      ))}
    </div>
  );
}
