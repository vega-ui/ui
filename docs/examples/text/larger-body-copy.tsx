import { Text } from '@vega-ui/react';

export default function LargerBodyCopy() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: '60ch' }}>
      <Text asChild textStyle='body-lg'>
        <p>Ship design changes to every product from one set of tokens.</p>
      </Text>
      <Text asChild textStyle='body'>
        <p>Update a color or radius once and every app that uses the theme picks it up on the next build.</p>
      </Text>
      <Text asChild textStyle='caption' style={{ color: 'var(--label-tertiary)', marginBlockStart: 'var(--spacing-2)' }}>
        <p>Prices exclude VAT. Annual plans are billed upfront.</p>
      </Text>
    </div>
  );
}
