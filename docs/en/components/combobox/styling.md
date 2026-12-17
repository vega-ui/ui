# Combobox Styling

## Overview

`Combobox` styles only its list. The field is a [TextField](../text-field/) with its own size and variables, and the options are [Option](../option/) rows styled with the `--option-*` variables, the same as in [Listbox](../listbox/).

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--combobox-size` | root, `ComboboxListbox` | Base for the list radius, set by `size` |
| `--option-size`, `--option-font-size`, `--option-line-height` | root, `ListboxOption` | Option height and text size, set by `size` |
| `--combobox-br-ratio` | root, `ComboboxListbox` | Shared radius ratio, `--br-ratio` by default |
| `--combobox-listbox-br-ratio` | `ComboboxListbox` | List-specific radius ratio override |
| `--combobox-icon-color` | `ComboboxIcon` | Icon color, `--label-tertiary` by default |

The list also reads global tokens:

| Token | Used By | Purpose |
| --- | --- | --- |
| `--surface-floating-base` | `ComboboxListbox` | List background color, glass over the content beneath |
| `--surface-shadow` | `ComboboxListbox` | List shadow |
| `--surface-floating-veil` | `ComboboxListbox` | How much of the surface color the glass keeps, `80%`; `100%` with `prefers-reduced-transparency: reduce`; see [floating surfaces](../../styling/themes.md#floating-surfaces) |
| `--surface-floating-backdrop` | `ComboboxListbox` | Blur of the content beneath, `blur(16px)`; `none` with `prefers-reduced-transparency: reduce` |
| `--z-index-popover` | `ComboboxListbox` | Stacking order |

## Part-Level Variables

### Root

Defined in `packages/ui/src/Combobox/style.module.css`. `size` maps `--combobox-size`:

- `sm`: `var(--control-sm-size)`
- `md`: `var(--control-md-size)`, the default
- `lg`: `var(--control-lg-size)`

The same `size` declares `--option-size`, `--option-font-size` and `--option-line-height` on the root, and every `ListboxOption` without its own `size` inherits them. The field height comes from `size` on `TextField`, so set both to the same token.

### ComboboxListbox

The list is positioned under the root with CSS anchor positioning and flips above it when there is no room below. It is at least as wide as the root and grows with its content, has `padding: var(--spacing-3)`, `gap: var(--spacing-2)` and `max-height: 250px`, and scrolls past that height. Its radius is the radius of its options plus that padding: `--combobox-size` times `--combobox-listbox-br-ratio`, or `--combobox-br-ratio` when it is not set, plus `--spacing-3`, so its corners follow theirs.

### ComboboxTrigger

A `Button` as tall as the field, and as wide with `square`, with the height, font size, line height and padding of the field from the `--button-size`, `--button-font-size`, `--button-line-height` and `--button-padding-inline` that the `TextField` root sets, or of its own `size`, transparent, in the text color, with the quaternary fills on hover and press.

### ComboboxIcon

Without its own `size`, the icon takes `--input-icon-size` from the `TextField`: `14px` for `sm` fields, `16px` for `md`, `18px` for `lg`, and `16px` outside a field. Its color is `var(--combobox-icon-color, var(--label-tertiary))`, and it turns upside down while the list is shown.

### ListboxOption

Rows inherit `--option-size`, `--option-font-size` and `--option-line-height` from the root, and `size` on an option overrides them. The colors and `--option-br-ratio` are defined on the rows themselves, so values set on the root or the list do not reach them; override them with a selector that targets the rows, or with `style` on each option. Rows with two lines of content need `height: 'auto'`.

## State And Variant Interaction

- The list animates with `:popover-open`: it fades and scales in, and fades out before it is hidden. With `prefers-reduced-motion: reduce` it does not scale.
- `:hover` gives an option the light hover background without making it active.
- `aria-selected='true'` switches an option to the primary colors. It follows the active option while there is one, and stays on the option of the picked value otherwise.
- `[aria-expanded='true']` on the input and on `ComboboxTrigger` while the list is shown; `ComboboxIcon` inside the trigger rotates by 180 degrees, `[aria-expanded='true'] > .icon`.
- Invalid, disabled and read-only states of the field come from `TextField` and the input attributes, such as `aria-invalid` and `:user-invalid`.

## Examples

### List shape and height

Set the ratio on the root to round the list, and change its height with a selector or with `style` on `ComboboxListbox`.

```css
.rounded-combobox {
  --combobox-listbox-br-ratio: 0.5;
}

.rounded-combobox [role='listbox'] {
  max-height: 320px;
}
```

### Two-line options

Options with an avatar and a secondary line set `height: 'auto'` and their own padding, and keep the written text in `label`.

<!-- example: combobox/rich-option-content.tsx -->
```tsx
import { Avatar, AvatarFallback, Combobox, ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger, Label, ListboxOption, TextField } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';

const people = [
  { id: 'amara', initials: 'AO', name: 'Amara Okafor', email: 'amara.okafor@northwind.example' },
  { id: 'boris', initials: 'BP', name: 'Boris Petrov', email: 'boris@northwind.example' },
  { id: 'chloe', initials: 'CL', name: 'Chloé Lefèvre-Durand', email: 'chloe.lefevre-durand.finance@northwind.example' },
  { id: 'dmitri', initials: 'DV', name: 'Dmitri Volkov', email: 'dmitri.volkov@northwind.example' },
  { id: 'elif', initials: 'EY', name: 'Elif Yılmaz', email: 'elif.yilmaz@northwind.example' },
];

export default function RichOptionContent() {
  const id = useId();
  const [query, setQuery] = useState('');
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const owner = people.find((person) => person.id === ownerId);
  const normalized = query.trim().toLowerCase();
  const matches = people.filter((person) => person.name.toLowerCase().includes(normalized) || person.email.includes(normalized));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Account owner</Label>
      <Combobox value={ownerId} onChangeValue={(next) => setOwnerId(next)}>
        <TextField>
          {owner && (
            <Avatar size='sm' aria-hidden='true' style={{ flexShrink: 0, marginInlineStart: 'var(--spacing-6)' }}>
              <AvatarFallback>{owner.initials}</AvatarFallback>
            </Avatar>
          )}
          <ComboboxInput id={id} placeholder='Name or email' value={query} onChange={(event) => setQuery(event.target.value)} />
          <ComboboxTrigger square aria-label='Show people'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='People' style={{ maxWidth: 320 }}>
          {matches.map((person) => (
            <ListboxOption
              key={person.id}
              value={person.id}
              label={person.name}
              style={{ height: 'auto', paddingBlock: 'var(--spacing-5)', gap: 'var(--spacing-6)' }}
            >
              <Avatar size='md' aria-hidden='true'>
                <AvatarFallback>{person.initials}</AvatarFallback>
              </Avatar>
              <span style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                <span>{person.name}</span>
                <span style={{ fontSize: 'var(--font-size-2)', opacity: 0.7, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {person.email}
                </span>
              </span>
            </ListboxOption>
          ))}
        </ComboboxListbox>
      </Combobox>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- the `popover`, `inset` and anchor positioning of `ComboboxListbox`, which keep it under the field and in the top layer
- the `mousedown` handling of the list, which keeps the focus in the input
- the active option background, which is the only sign of the keyboard position
- the field and the options at different size tokens, which makes the list rows look unrelated to the field
