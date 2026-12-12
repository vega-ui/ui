import { Text } from '@vega-ui/react';

export default function LocalColorOverride() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%' }}>
      <Text textStyle='body'>Starter plan, billed monthly</Text>
      <div style={{ display: 'grid', gap: 'var(--spacing-1)', color: 'var(--label-secondary)' }}>
        <Text textStyle='body-sm'>Renews on April 1</Text>
        <Text textStyle='body-sm'>Visa ending in 4242</Text>
        <Text textStyle='body-sm' style={{ color: 'var(--color-error)' }}>
          Card expires this month
        </Text>
      </div>
    </div>
  );
}
