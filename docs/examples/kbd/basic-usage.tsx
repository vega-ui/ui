import { Kbd, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild textStyle='body'>
      <p>
        Press <Kbd>Esc</Kbd> to close the panel without saving.
      </p>
    </Text>
  );
}
