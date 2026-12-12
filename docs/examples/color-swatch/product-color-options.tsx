import { ColorSwatch, Text } from '@vega-ui/react';

const products = [
  {
    name: 'Everyday Tote',
    price: '$48',
    colors: [
      { name: 'Sand', value: '#d6c4a8' },
      { name: 'Olive', value: '#6b7247' },
      { name: 'Black', value: '#1c1c1e' },
    ],
  },
  {
    name: 'Weekend Duffel',
    price: '$96',
    colors: [
      { name: 'Navy', value: '#1e3a5f' },
      { name: 'Rust', value: '#b5562b' },
    ],
  },
];

export default function ProductColorOptions() {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 320 }}>
      {products.map((product) => (
        <li key={product.name} style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 'var(--spacing-3) var(--spacing-8)' }}>
          <Text textStyle='label-lg'>{product.name}</Text>
          <Text textStyle='body' style={{ fontVariantNumeric: 'tabular-nums' }}>{product.price}</Text>
          <div role='group' aria-label={`${product.name} colors`} style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
            {product.colors.map((color) => (
              <ColorSwatch key={color.name} role='img' aria-label={color.name} title={color.name} color={color.value} size='xs' />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
