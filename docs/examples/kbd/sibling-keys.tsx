import { Kbd, Text } from '@vega-ui/react';

export default function SiblingKeys() {
  return (
    <Text asChild textStyle='body'>
      <p style={{ maxWidth: '60ch' }}>
        Press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> to open the command menu, or <Kbd>G</Kbd> then <Kbd>P</Kbd> to go to
        your projects.
      </p>
    </Text>
  );
}
