# TokenGroup Styling

## Overview

`TokenGroup` sets the size of its tokens and draws nothing itself. `TokenList` lays the tokens out as a wrapping `flex` row with a gap of `var(--spacing-3)`. A `Token` is a pill on `--fills-secondary` with `--label-primary` text, a step lower than a control of the same size; a selected token looks like a ghost primary `Button`: `--color-primary-500` text on a tint of it. `TokenRemove` is a round transparent button that takes the color of its token.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--token-size` | tokens, `TokenRemove` | Height of a token; the padding, the radius and the size of `TokenRemove` follow it. `size` on the group sets it. |
| `--token-font-size` | tokens | Font size; `size` sets it. |
| `--token-line-height` | tokens | Line height; `size` sets it. |
| `--token-color` | tokens | Text color, which `TokenRemove` takes too. |
| `--token-background-color` | tokens | Background, with `--token-background-color-hover` and `--token-background-color-active`. |

## Part-Level Variables

- `TokenGroup`: sets `--token-size` to the control height of its `size` minus `var(--spacing-4)`, and `--token-font-size` and `--token-line-height` to the control text of that size.
- `TokenList`: `display: flex`, `flex-wrap: wrap`, `gap: var(--spacing-3)`, no list margins or bullets.
- `Token`: `--token-color: var(--label-primary)`, `--token-background-color: var(--fills-secondary)` with the `-hover` and `-active` fills; padding of a third of `--token-size`, radius of `--token-size` times `--br-ratio`, `gap: var(--spacing-3)` between the text and `TokenRemove`.
- `TokenRemove`: a circle of `--token-size` minus `var(--spacing-4)`, with an icon of half that, the color of its token, and a hover and active fill of that color at 12% and 18%.

## State And Variant Interaction

- `[aria-selected]` is present only when the group has `selection`; the hover and active fills apply only then, since a token without selection cannot be pressed.
- `[data-selected]` marks a selected token: `--token-color: var(--color-primary-500)` and `--token-background-color` a tint of that color at 10%, with 15% on hover and 20% on press.
- `[data-disabled]` marks a disabled token, dimmed by `--disabled-opacity`; its disabled `TokenRemove` is not dimmed a second time.
- `:focus-visible` on a token draws the focus ring of the buttons.
- `[role='grid'][aria-multiselectable='true']` tells a group with `selection='multiple'` apart.

## Examples

Pass `className='outlinedTokens'` to the group for outlined tokens and a neutral selected state:

<!-- example: token-group/styling-examples.css -->
```css
.outlinedTokens [role='gridcell'] {
  --token-background-color: transparent;
  --token-background-color-hover: var(--fills-tertiary);
  --token-background-color-active: var(--fills-secondary);

  box-shadow: inset 0 0 0 1px var(--separator-opaque);
}

.outlinedTokens [role='gridcell'][data-selected] {
  --token-color: var(--label-primary);
  --token-background-color: var(--fills-secondary);
  --token-background-color-hover: var(--fills-secondary-strong);
  --token-background-color-active: var(--fills-secondary-stronger);

  box-shadow: inset 0 0 0 2px var(--label-primary);
}
```
<!-- /example -->

Set the token variables on a single token for a color of its own, like the colors of a ghost `Badge`:

<!-- example: token-group/colored-tokens.tsx -->
```tsx
import { useState, type CSSProperties } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const tint = (color: string) => ({
  '--token-color': `var(--color-${color}-accent-700)`,
  '--token-background-color': `oklch(from var(--color-${color}-500) l calc(c + 0.03) h / 0.10)`,
}) as CSSProperties;

const initial = [
  { name: 'Bug', color: 'red' },
  { name: 'Feature', color: 'green' },
  { name: 'Docs', color: 'blue' },
  { name: 'Blocked', color: 'amber' },
  { name: 'Design', color: 'purple' },
];

export default function ColoredTokens() {
  const [labels, setLabels] = useState(initial);

  return (
    <TokenGroup aria-label='Issue labels' size='sm' style={{ maxWidth: 360 }}>
      <TokenList>
        {labels.map((label) => (
          <Token key={label.name} value={label.name} style={tint(label.color)}>
            {label.name}
            <TokenRemove aria-label={`Remove ${label.name}`} onClick={() => setLabels((current) => current.filter((item) => item.name !== label.name))}>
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

## Do Not Override

- Do not remove the focus ring: the arrow keys move the focus without selecting, so the ring is the only sign of the focused token.
- Do not reorder the tokens with `order` or `row-reverse`: the arrow keys follow the order in the DOM.
- Do not hide a token with `display: none`: it stays a token. Remove it from your state.
- Do not make the selected token differ only by a hue: keep a fill or a border that shows without color.
