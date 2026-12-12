# Text

## Doc Profile

`primitive`

## Summary

`Text` is the base body-typography primitive. It applies a theme text style while allowing semantic composition through `asChild`.

## Imports

```tsx
import { Text, type TextProps, type TextSize } from '@vega-ui/react';
```

## Exported Types

- `TextProps`
- `TextStyle`

## Basic Usage

<!-- example: text/basic-usage.tsx -->
```tsx
import { Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild textStyle='body'>
      <p style={{ maxWidth: '60ch' }}>
        Your trial ends in 5 days. Add a payment method to keep your projects, history and integrations.
      </p>
    </Text>
  );
}
```
<!-- /example -->

## Variants

- Size: `1` through `11`
- Weight: `400`, `500`, `600`, `700`, `900`
- Composition: default element or `asChild`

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

- `asChild` changes the rendered element but keeps the text styling contract.
- Whitespace collapses like in a native `<span>`; set `whiteSpace: 'pre-line'` to keep newlines from content strings.
- Very large text sizes should still be checked against layout and line length.

## Common Mistakes

- Using `Text` where document headings should be semantic `Heading`.
- Overriding weight and size ad hoc instead of using the text styles.
- Forgetting that multiline content will preserve line breaks.
