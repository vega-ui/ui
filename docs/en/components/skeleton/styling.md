# Skeleton Styling

## Overview

While loading, `Skeleton` turns the element into a flat fill: the text becomes transparent, children are hidden with `visibility: hidden`, and borders, shadows, background images and pointer events are removed. The fill pulses between two colors.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--skeleton-color` | root | fill, `--fills-primary` by default |
| `--skeleton-pulse-color` | root | the color the fill pulses to, `--fills-secondary` by default |
| `--skeleton-radius` | root | corner radius of the placeholder, `--radius-1` by default |

## Part-Level Variables

### Root

While `data-loading` is set, the root:

- reads `--skeleton-color`, `--skeleton-pulse-color` and `--skeleton-radius` with their defaults as fallbacks, so set them on the `Skeleton`, through a class, or on a parent to restyle every placeholder inside it
- uses `box-decoration-break: clone`, so wrapped text gets a separate bar on every line
- is `inline-block` when it is empty, so `width` and `height` apply
- fades in after a 300 ms delay and pulses once a second; under `prefers-reduced-motion` only the fade stays

## State And Variant Interaction

- With `loading={false}` none of these styles apply, and the element looks exactly like the content.
- With `asChild`, the styles apply to the child, so the placeholder keeps its size and replaces its own radius with `--skeleton-radius`.

## Examples

### Colors and radius

Set the variables on the `Skeleton`, through a class, or on a parent. `--skeleton-radius: 50%` makes a circle for an avatar.

<!-- example: skeleton/custom-colors.tsx -->
```tsx
import { Skeleton, Text } from '@vega-ui/react';
import type { CSSProperties } from 'react';

const softer = {
  width: 200,
  height: 16,
  '--skeleton-color': 'var(--fills-secondary)',
  '--skeleton-pulse-color': 'var(--fills-tertiary)',
} as CSSProperties;

const pill = {
  width: 120,
  height: 24,
  '--skeleton-radius': 'var(--radius-8)',
} as CSSProperties;

const circle = {
  width: 40,
  height: 40,
  '--skeleton-radius': '50%',
} as CSSProperties;

export default function CustomColors() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 'var(--spacing-8) var(--spacing-10)' }}>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Default</Text>
      <Skeleton style={{ width: 200, height: 16 }} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Softer</Text>
      <Skeleton style={softer} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Pill</Text>
      <Skeleton style={pill} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Circle</Text>
      <Skeleton style={circle} />
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- `visibility` of the children, which would show real controls through the fill
- `inert` or `aria-hidden`, which keep placeholder content away from the keyboard and screen readers
- the animation delay to zero, which brings back the flash on fast loads
