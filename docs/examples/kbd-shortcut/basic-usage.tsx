import { Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild textStyle='body-sm'>
      <p>
        Show all commands with{' '}
        <KbdShortcut textStyle='body-sm'>
          <Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd>+<Kbd>P</Kbd>
        </KbdShortcut>
        .
      </p>
    </Text>
  );
}
