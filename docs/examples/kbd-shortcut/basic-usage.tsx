import { Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild size={2}>
      <p>
        Show all commands with{' '}
        <KbdShortcut size={2}>
          <Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd>+<Kbd>P</Kbd>
        </KbdShortcut>
        .
      </p>
    </Text>
  );
}
