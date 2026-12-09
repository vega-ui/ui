import { Heading, Kbd, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text size={2}>
        Default size inside small text: <Kbd>Esc</Kbd>
      </Text>
      <Text size={2}>
        Matched to the text: <Kbd size={2}>Esc</Kbd>
      </Text>
      <Heading as='h3' size={6}>
        Press <Kbd size={6}>Tab</Kbd> to move on
      </Heading>
    </div>
  );
}
