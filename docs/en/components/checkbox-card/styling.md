# CheckboxCard Styling

## Overview

`CheckboxCard` builds on `Card` and adds a small card-specific styling layer for orientation, hover, checked and indeterminate border treatment, and the dimmed disabled state.

## Public CSS Variables

| Variable | Purpose |
| --- | --- |
| `--card-background-color` | card surface, from `Card` |
| `--card-border-color` | main border color, adjusted by state |
| `--checkbox-card-title-font-size`, `--checkbox-card-title-line-height`, `--checkbox-card-title-font-weight`, `--checkbox-card-title-letter-spacing` | text of `CheckboxCardTitle` for the size of the root, unless the title has its own `textStyle` |
| `--checkbox-card-description-font-size`, `--checkbox-card-description-line-height`, `--checkbox-card-description-font-weight`, `--checkbox-card-description-letter-spacing` | text of `CheckboxCardDescription` for the size of the root, unless the description has its own `textStyle` |
| `--checkbox-size` | size of the checkbox in `CheckboxCardControl`: `md` for the card sizes `sm` and `md`, `lg` for `lg`, unless the control has its own `size` |
| `--checkbox-checked-background-color`, `--checkbox-checked-border-color-hover`, `--checkbox-checked-border-color-active`, `--checkbox-checked-color` | checked colors of the checkbox in `CheckboxCardControl` for the `variant` of the root, unless the control has its own `variant` |

## Part-Level Variables

### Root

The root `.checkboxCard` element owns orientation, hover, active and checked border styling, and the disabled opacity.

### Content

`CheckboxCardContent`, `CheckboxCardTitle`, and `CheckboxCardDescription` rely mostly on the `Card` text and spacing layer.

### Control

`CheckboxCardControl` is a `Checkbox` without its own `size` and `variant`, so it inherits `--checkbox-size` and the `--checkbox-checked-*` colors that the root sets for its size and variant.

## State And Variant Interaction

- `data-orientation='vertical' | 'horizontal'` changes layout direction and spacing.
- `data-variant='primary' | 'secondary'` changes checked and indeterminate border color.
- `:has(input[type='checkbox']:checked)` and `:has(...:indeterminate)` drive selected border state.
- A disabled checkbox dims the whole card with `opacity: var(--disabled-opacity)` and turns off the hover and active borders. Inside, the card sets `--disabled-opacity: 1`, so the checkbox is not dimmed twice.
- `aria-invalid='true'` on `CheckboxCardControlInput` or its `:user-invalid`, for example a `required` card left unchecked after a submit attempt, sets `--card-border-color` to `--color-error`. The component never sets `aria-invalid` itself.

## Examples

### Local minimum width override

The root has `min-width: 220px`. Lower it with a local class when several short cards should fit in one row; the example imports the stylesheet next to it.

<!-- example: checkbox-card/local-minimum-width-override.css -->
```css
.compactPlanCard {
  min-width: 104px;
}
```
<!-- /example -->

<!-- example: checkbox-card/local-minimum-width-override.tsx -->
```tsx
import {
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxIndicator,
} from '@vega-ui/react';
import { CheckIcon, MinusIcon } from '@vega-ui/icons';
import './local-minimum-width-override.css';

const regions = [
  { value: 'eu', title: 'Europe', description: 'Frankfurt' },
  { value: 'us', title: 'US', description: 'Virginia' },
  { value: 'apac', title: 'Asia', description: 'Singapore' },
];

export default function LocalMinimumWidthOverride() {
  return (
    <div role='group' aria-label='Backup regions' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-4)', width: '100%' }}>
      {regions.map((region) => (
        <CheckboxCard key={region.value} size='sm' className='compactPlanCard'>
          <CheckboxCardContent>
            <CheckboxCardTitle>{region.title}</CheckboxCardTitle>
            <CheckboxCardDescription>{region.description}</CheckboxCardDescription>
          </CheckboxCardContent>
          <CheckboxCardControl>
            <CheckboxCardControlInput name='regions' value={region.value} defaultChecked={region.value === 'eu'} />
            <CheckboxIndicator>
              <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
              <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
            </CheckboxIndicator>
          </CheckboxCardControl>
        </CheckboxCard>
      ))}
    </div>
  );
}
```
<!-- /example -->

### Custom state icons

The state icons are the parts of `Checkbox`, and neither draws an icon of its own, so each state shows the icon you pass, from any icon set or your own SVG. The usual look is `<CheckIcon strokeWidth={4} />` and `<MinusIcon strokeWidth={4} />`; here a rocket and a diff sign take their place.

<!-- example: checkbox-card/custom-state-icons.tsx -->
```tsx
import {
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxIndicator,
} from '@vega-ui/react';
import { CheckIcon, DiffIcon, MinusIcon, RocketIcon } from '@vega-ui/icons';

export default function CustomStateIcons() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-6)', width: '100%' }}>
      <CheckboxCard>
        <CheckboxCardContent>
          <CheckboxCardTitle>Deploy after merge</CheckboxCardTitle>
          <CheckboxCardDescription>Ship to production as soon as checks pass.</CheckboxCardDescription>
        </CheckboxCardContent>
        <CheckboxCardControl>
          <CheckboxCardControlInput defaultChecked />
          <CheckboxIndicator>
            <CheckboxCheckedIcon>
              <RocketIcon />
            </CheckboxCheckedIcon>
            <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
          </CheckboxIndicator>
        </CheckboxCardControl>
      </CheckboxCard>
      <CheckboxCard>
        <CheckboxCardContent>
          <CheckboxCardTitle>Review changed files</CheckboxCardTitle>
          <CheckboxCardDescription>3 of 12 files are already reviewed.</CheckboxCardDescription>
        </CheckboxCardContent>
        <CheckboxCardControl>
          <CheckboxCardControlInput indeterminate />
          <CheckboxIndicator>
            <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
            <CheckboxIndeterminateIcon>
              <DiffIcon />
            </CheckboxIndeterminateIcon>
          </CheckboxIndicator>
        </CheckboxCardControl>
      </CheckboxCard>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- breaking the labeled-card click target with pointer-events hacks
- styling checked cards in ways that hide disabled or indeterminate state
- treating descriptive text spacing as if it were independent from card orientation
