import { Heading, Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text textStyle='body-sm'>
        Default size inside small text:{' '}
        <KbdShortcut>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Text>
      <Text textStyle='body-sm'>
        Matched to the text:{' '}
        <KbdShortcut textStyle='body-sm'>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Text>
      <Heading as='h3' textStyle='heading-sm'>
        Save with{' '}
        <KbdShortcut textStyle='heading-sm'>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Heading>
    </div>
  );
}
