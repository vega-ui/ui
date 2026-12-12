# KbdShortcut Anatomy

## Overview

`KbdShortcut` is a single-part primitive that wraps [Kbd](../kbd/). Together they follow the HTML specification for a key combination: one `<kbd>` per key inside an outer `<kbd>`.

## Required Parts

### `KbdShortcut`

Required. Owns the outer `<kbd>`, draws the plate and sets the size of the keys.

### `Kbd`

Required inside. One per key; inside `KbdShortcut` it is a plain glyph.

## Optional Parts

Text separators such as `+` between the keys.

## Composition Order

1. `KbdShortcut`
2. `Kbd`, one per key
3. optional separators between the `Kbd`

## Valid Composition Patterns

<!-- example: kbd-shortcut/basic-usage.tsx -->
```tsx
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
```
<!-- /example -->

## Invalid Composition Patterns

### Keys as plain text

`<KbdShortcut>Ctrl+Shift+P</KbdShortcut>` has no keys inside. Wrap each key in its own `Kbd`.

### Keys pressed one after another

A sequence like `G` then `P` is not a shortcut. Put the `Kbd` side by side without `KbdShortcut`.
