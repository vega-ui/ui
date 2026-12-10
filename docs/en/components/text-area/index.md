# TextArea

## Doc Profile

`form-control`

## Summary

`TextArea` is the multiline text input for longer free-form content. It combines native textarea semantics with size and error styling when the product value is intentionally multiline.

## Imports

```tsx
import { TextArea, type TextAreaProps, type TextAreaSize } from '@vega-ui/react';
```

## Exported Types

- `TextAreaProps`
- `TextAreaSize = 'sm' | 'md' | 'lg' | string`

## Basic Usage

<!-- example: text-area/issue-description.tsx -->
```tsx
import { HelperText, Label, TextArea } from '@vega-ui/react';
import { useId } from 'react';

export default function IssueDescription() {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%' }}>
      <Label htmlFor={id}>What went wrong?</Label>
      <TextArea
        id={id}
        name='description'
        rows={4}
        style={{ width: '100%' }}
        placeholder='Steps to reproduce, what you expected and what happened instead'
        aria-describedby={hintId}
      />
      <HelperText id={hintId}>Include the page URL and the time it happened, if you know it.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Variants

- Size: `sm`, `md`, `lg`
- State: default, invalid (`aria-invalid` or `:user-invalid`), disabled
- Layout: the native width from `cols`, or a width from your class such as `width: 100%`
- Value model: controlled or uncontrolled

## Related Docs

- [Examples](./examples.md)
- [Anatomy](./anatomy.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Patterns](./patterns.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- Long content and resize behavior should be tested in constrained layouts.
- A width from your class changes width, not height strategy.
- `TextArea` is better for multiline content than forcing multi-line behavior into `TextField`.
- Validation, helper text, and layout should account for long content, not just the first visible lines.

## Common Mistakes

- Using `TextArea` for short single-line values.
- Forgetting helper text or labels around long-form input.
- Treating the red outline as a replacement for real validation messaging.
