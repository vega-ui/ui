# Code Styling

## Overview

`Code` applies a compact inline surface on top of the shared `Text` model.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--code-font-family` | root | inline code font family |
| `--fills-secondary` | root | background fill |
| `--label-secondary` | `color` | code text color |

## Part-Level Variables

### Root

The root sets:

- monospace font fallback through `--code-font-family`
- `background-color: var(--fills-secondary)`
- `color: var(--label-secondary)` for the text color

## State And Variant Interaction

- `Code` does not define local state variants.
- Visual changes mainly come from inherited `Text` sizing and global theme tokens.

## Examples

### Size inside surrounding text

Without `textStyle`, `Code` takes the size of the text around it. Pass `textStyle` only to set another text style.

<!-- example: code/inline-code-token.tsx -->
```tsx
import { Code, Heading, Text } from '@vega-ui/react';

export default function InlineCodeToken() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text textStyle='body-sm'>
        Default size inside small text: <Code>workspace_slug</Code>
      </Text>
      <Text textStyle='body-sm'>
        Matched to the text: <Code textStyle='body-sm'>workspace_slug</Code>
      </Text>
      <Heading as='h3' textStyle='heading-sm'>
        The <Code textStyle='heading-sm'>useListbox</Code> hook
      </Heading>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- removing code semantics and keeping only the chip styling
- using low-contrast background and text combinations
- forcing block-level layout for long snippets instead of switching to a proper code block component
