# Kbd Patterns

## Key In Instructional Copy

When to use:

- a sentence tells users which key to press

Composition notes:

- wrap only the key name in `Kbd`
- leave `textStyle` out so the key matches the surrounding text

Trade-offs:

- easy to spot in a paragraph
- a key mentioned many times in a row turns into visual noise

<!-- example: kbd/basic-usage.tsx -->
```tsx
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
```
<!-- /example -->

## Separate Plates

When to use:

- the individual keys matter: a sequence like `G` then `P`, or a keyboard guide that points at single keys

Composition notes:

- one `Kbd` per key, separated by a space
- a sequence reads naturally with a word between the keys, like "then"
- for keys pressed together, use [KbdShortcut](../kbd-shortcut/patterns.md) instead

Trade-offs:

- each key stands out on its own
- at the end of a line the keys can break apart

<!-- example: kbd/sibling-keys.tsx -->
```tsx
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
```
<!-- /example -->
