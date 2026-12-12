# Skeleton

## Doc Profile

`primitive`

## Summary

`Skeleton` covers content that is still loading with a placeholder of the same shape. It wraps the real content, the way SwiftUI redacts a view: the text, the avatar, the field and the button are already in place, and `Skeleton` only paints over them while `loading` is true. There are no shape presets; an empty `Skeleton` is a `<span>` you size yourself for content that does not exist yet.

## Imports

```tsx
import { Skeleton, type SkeletonProps } from '@vega-ui/react';
```

## Exported Types

- `SkeletonProps`

## Basic Usage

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

## Variants

- Inline text: a `<span>` around text; every line gets its own bar
- Control shape: `asChild` on a `Button`, `Avatar`, `TextField`, `Badge` or `Card`, so the placeholder has the exact shape of the control
- Free shape: an empty `Skeleton` sized with `style` or `className`
- Round shape: `--skeleton-radius: 50%`, for an avatar

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Patterns](./patterns.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- `loading` is `true` by default. When it is `false`, `Skeleton` adds nothing: the content is shown as is, and the DOM stays the same, so nothing remounts.
- The placeholder appears after about 300 ms with a short fade, so a fast load never flashes. Until then the content is already hidden.
- The pulse stops under `prefers-reduced-motion`; the fill stays.
- While loading, the element is `inert` and `aria-hidden`, so a loading control cannot be focused or clicked.

## Common Mistakes

- Building a fake layout from empty blocks when the real component can be wrapped. Wrap the heading, the avatar or the field itself.
- Leaving the loading region without `aria-busy`. `Skeleton` announces nothing; mark the region with `aria-busy={loading}`.
- Wrapping a whole page in one `Skeleton`. It paints one block; wrap the pieces that wait for data.
