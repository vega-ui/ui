# AvatarStack Styling

## Overview

`AvatarStack` styling is intentionally small. The root establishes horizontal layout and sets the avatar variables for its `size` and `variant`, and the overlap effect is driven by `AvatarStackItem` mask and margin behavior.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--avatar-size` | items, item overlap math | avatar size, set by the root for its `size`; also the base for overlap and hover spread |
| `--avatar-background-color`, `--avatar-color` | items | avatar colors, set by the root for its `variant` |
| `--avatar-stack-item-gap` | item overlap math | inner overlap offset |

## Part-Level Variables

### Root

The root uses `display: flex`. It has `data-size` and `data-variant` and sets `--avatar-size`, `--avatar-background-color` and `--avatar-color` for them; the items inherit these variables.

### Item

Non-first items compute a radial mask from `--avatar-size`, creating the overlap cutout. Hover temporarily removes the mask and adds inline margin.

## State And Variant Interaction

- size and variant come from the variables the root sets; `size` or `variant` on an item sets them on that item and wins over the stack
- hover affects overlap spacing for the hovered item and its neighbor

## Examples

### Stack sizes

<!-- example: avatar-stack/small-overlapping-avatars.tsx -->
```tsx
import { AvatarFallback, AvatarStack, AvatarStackItem, Text } from '@vega-ui/react';

const sizes = ['xs', 'sm', 'md', 'lg'];
const people = [
  { name: 'Maria Chen', initials: 'MC' },
  { name: 'Omar Haddad', initials: 'OH' },
  { name: 'Lena Fischer', initials: 'LF' },
];

export default function SmallOverlappingAvatars() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      {sizes.map((size) => (
        <div key={size} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <Text textStyle='body-sm' style={{ width: 'var(--spacing-12)', color: 'var(--label-secondary)' }}>{size}</Text>
          <AvatarStack size={size} role='group' aria-label={`Team members, size ${size}`}>
            {people.map((person) => (
              <AvatarStackItem key={person.name} role='img' aria-label={person.name}>
                <AvatarFallback>{person.initials}</AvatarFallback>
              </AvatarStackItem>
            ))}
          </AvatarStack>
        </div>
      ))}
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- mixing avatar sizes within one stack
- removing the overlap mask without revisiting spacing behavior
