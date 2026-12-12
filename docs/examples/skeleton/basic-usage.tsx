import { Heading, Skeleton, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
      <Heading as='h3' textStyle='title'>
        <Skeleton>Design system</Skeleton>
      </Heading>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        <Skeleton>Updated 2 hours ago by Dana Whitfield</Skeleton>
      </Text>
    </div>
  );
}
