import { Code, Text } from '@vega-ui/react';

export default function LongInlinePath() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%' }}>
      <Text asChild textStyle='body-sm'>
        <p>
          Edit <Code textStyle='body-sm'>packages/ui/src/Grid/components/GridColumnHeader/GridColumnHeader.tsx</Code>{' '}
          to change the sort icon.
        </p>
      </Text>
      <Text asChild textStyle='body-sm'>
        <p>
          Deployed commit <Code textStyle='body-sm'>9f3c2a7e4b1d08c6f5a2e9d7b3c1f0a8e6d4b2c9</Code>
        </p>
      </Text>
    </div>
  );
}
