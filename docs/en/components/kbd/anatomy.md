# Kbd Anatomy

## Overview

`Kbd` is a single-part primitive. It renders semantic `<kbd>` on a small plate. Keys pressed together go in the sibling component [KbdShortcut](../kbd-shortcut/).

## Required Parts

### `Kbd`

Required. Owns the `<kbd>` element and the plate.

## Optional Parts

There are no exported child parts.

## Composition Order

1. `Kbd`
2. the key name or symbol

## Valid Composition Patterns

A single key sits inline inside a `Text` paragraph.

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

## Invalid Composition Patterns

### A whole combination as one string

`<Kbd>Ctrl+Shift+P</Kbd>` marks three keys as one. The HTML specification describes a combination as one `<kbd>` per key inside an outer `<kbd>`: use `KbdShortcut` with one `Kbd` per key.

### `Kbd` nested in `Kbd`

A `Kbd` inside another `Kbd` draws a plate inside a plate. Use `KbdShortcut` as the outer element.

### `Kbd` for something that is not a key

Commands, file names and code are not keys. Use `Code` for them.
