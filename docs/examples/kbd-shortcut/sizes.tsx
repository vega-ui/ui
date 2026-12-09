import { Heading, Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text size={2}>
        Default size inside small text:{' '}
        <KbdShortcut>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Text>
      <Text size={2}>
        Matched to the text:{' '}
        <KbdShortcut size={2}>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Text>
      <Heading as='h3' size={6}>
        Save with{' '}
        <KbdShortcut size={6}>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Heading>
    </div>
  );
}
