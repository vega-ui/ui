import { Heading, Kbd, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text textStyle='body-sm'>
        Default size inside small text: <Kbd>Esc</Kbd>
      </Text>
      <Text textStyle='body-sm'>
        Matched to the text: <Kbd textStyle='body-sm'>Esc</Kbd>
      </Text>
      <Heading as='h3' textStyle='heading-sm'>
        Press <Kbd textStyle='heading-sm'>Tab</Kbd> to move on
      </Heading>
    </div>
  );
}
