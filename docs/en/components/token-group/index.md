# TokenGroup

## Doc Profile

`advanced interactive`

## Summary

`TokenGroup` shows a set of values as tokens, like the people, labels or filters chosen next to a field. It is a grid of one row: `TokenList` is the row and every `Token` a cell, as in the [WAI-ARIA grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/). Tab enters the group on a token and then its `TokenRemove`, the arrow keys move between the tokens, Delete or Backspace removes the focused one through its `TokenRemove`, and with `selection` the tokens can be selected with Space or a click. Tokens live beside a field, never inside it.

## Imports

```tsx
import {
  TokenGroup,
  TokenList,
  Token,
  TokenRemove,
  type TokenGroupProps,
  type TokenListProps,
  type TokenProps,
  type TokenRemoveProps,
  type TokenGroupValue,
  type TokenSelection,
  type TokenSize,
} from '@vega-ui/react';
```

## Exported Types

- `TokenGroupProps`
- `TokenListProps`
- `TokenProps`
- `TokenRemoveProps`
- `TokenGroupValue`
- `TokenSelection`
- `TokenSize`

## Minimal Composition

<!-- example: token-group/minimal-composition.tsx -->
```tsx
import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  const [labels, setLabels] = useState(['Design', 'Research', 'Q3']);

  return (
    <TokenGroup aria-label='Labels' size='sm'>
      <TokenList>
        {labels.map((label) => (
          <Token key={label} value={label}>
            {label}
            <TokenRemove aria-label={`Remove ${label}`} onClick={() => setLabels((current) => current.filter((item) => item !== label))}>
              <Icon><XIcon strokeWidth={2.5} /></Icon>
            </TokenRemove>
          </Token>
        ))}
      </TokenList>
    </TokenGroup>
  );
}
```
<!-- /example -->

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose the token once in a file of your own, with your icon set, and import it everywhere. `MyToken` passes its props to `Token` and renders a `TokenRemove` with your icon when it gets `removeLabel` and `onRemove`. See [Component recipes](../../recipes.md).

<!-- example: token-group/recipe.tsx -->
```tsx
import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove, type TokenProps } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

interface MyTokenProps extends TokenProps {
  removeLabel?: string
  onRemove?(): void
}

export function MyToken({ removeLabel, onRemove, children, ...props }: MyTokenProps) {
  return (
    <Token {...props}>
      {children}
      {removeLabel !== undefined && onRemove !== undefined && (
        <TokenRemove aria-label={removeLabel} onClick={onRemove}>
          <Icon><XIcon strokeWidth={2.5} /></Icon>
        </TokenRemove>
      )}
    </Token>
  );
}

export default function Recipe() {
  const [cities, setCities] = useState(['Lisbon', 'Osaka', 'Toronto']);

  return (
    <TokenGroup aria-label='Cities' size='sm'>
      <TokenList>
        {cities.map((city) => (
          <MyToken key={city} value={city} removeLabel={`Remove ${city}`} onRemove={() => setCities((current) => current.filter((item) => item !== city))}>
            {city}
          </MyToken>
        ))}
      </TokenList>
    </TokenGroup>
  );
}
```
<!-- /example -->

## Required Parts

- `TokenGroup`: the grid, named by your `aria-label` or `aria-labelledby`
- `TokenList`: its one row, which holds the tokens
- `Token`: a token with a unique `value`

## Optional Parts

- `TokenRemove` inside a token: the button that removes it, with your `aria-label` and icon
- `Icon` inside `TokenRemove`: the glyph of the button, usually a cross

## Composition Order

1. `TokenGroup`
2. `TokenList`
3. `Token`, each with a unique `value`, in the order they are shown
4. Its content: the text, then `TokenRemove` with an `Icon` when the token can be removed

## Variants

- Without selection (default), or selectable through `selection`: `single` with a `string | null` value, `multiple` with a `string[]` value
- Uncontrolled through `defaultValue`, or controlled through `value` and `onChangeValue`
- Sizes through `size`: `sm`, `md`, `lg`, a step below the controls of the same size
- Disabled through `disabled` on the group for all its tokens, or on a token for that token only
- Removable tokens with a `TokenRemove`, or read-only tokens with text alone

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)
- [Combobox](../combobox/)

## Edge Cases

- The group keeps no list of tokens: you render a `Token` for every value and remove it in the `onClick` of its `TokenRemove`. Delete and Backspace only press that button.
- When the token holding the focus is removed, the focus moves to the next token, to the previous one after the last, or to the element before the group when no token is left. Keep the group rendered while it is empty, so it can move the focus.
- A token removed while the focus is elsewhere, like by a "Clear all" button, leaves the focus where it is.
- Only the `TokenRemove` of the focused token is in the tab order, right after it: Tab from a token moves to its button, and the next Tab leaves the group. Delete or Backspace on the token presses the same button.
- With `selection='single'`, a press on the selected token keeps it selected, as a radio does. Start with `defaultValue={null}` for no selected token.
- A disabled token is skipped by the arrow keys and can be neither selected nor removed; its `TokenRemove` is disabled too.
- The group renders no hidden inputs: its tokens are not part of a form submission.

## Common Mistakes

- Leaving the group or a `TokenRemove` without `aria-label`: the components never set a label themselves.
- Giving two tokens the same `value`: the group tells its tokens apart only by `value`.
- Putting a `Token` straight into `TokenGroup` without `TokenList`: the grid needs its row.
- Putting tokens inside a text field: a field with tokens in it has no pattern assistive technologies support well. Put the group next to the field.
- Putting buttons other than `TokenRemove` or links inside a token: the token is a cell the keyboard moves to as a whole.
