# Skeleton Anatomy

## Overview

`Skeleton` is a single-part primitive. It is a `<span>`, or with `asChild` the element it wraps, and while `loading` is true it paints that element with a fill and hides its content.

## Required Parts

### `Skeleton`

Required. Owns the placeholder fill, `inert`, `aria-hidden` and `data-loading` while loading.

## Optional Parts

There are no exported child parts. The content inside is your own: text, or one element with `asChild`.

## Composition Order

1. the element that sets the type, such as `Heading` or `Text`
2. `Skeleton`
3. the text that waits for data

With `asChild`, `Skeleton` comes first and the control goes inside it.

## Valid Composition Patterns

Text sits inside `Skeleton`, and `Skeleton` sits inside the typography element, so the bar takes the size of the real text.

<!-- example: skeleton/basic-usage.tsx -->
```tsx
import { Heading, Skeleton, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
      <Heading as='h3' textStyle='title'>
        <Skeleton>Design system</Skeleton>
      </Heading>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        <Skeleton>Updated 2 hours ago by Dana Whitfield</Skeleton>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Invalid Composition Patterns

### Empty blocks that copy a component

A grey box sized like a button next to the real button you will render later duplicates the layout and drifts from it. Wrap the `Button` with `asChild` instead.

### `Skeleton` around a block element

A `<span>` around a `<div>` or a `<p>` is invalid HTML. Put `Skeleton` inside the paragraph, or use `asChild` on the block.
