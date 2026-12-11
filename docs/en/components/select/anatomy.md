# Select Anatomy

## Overview

`Select` is a compound component. The root owns open state, selection state, option registration, keyboard navigation, and typeahead behavior. The exported child parts consume that shared context.

## Required Parts

### `Select`

Root provider for the whole composition.

- Required: yes
- Owns: selected value, open state, active option, keyboard interactions
- Must wrap every other `Select*` part

### `SelectCombobox`

Visible trigger surface that opens and closes the listbox.

- Required: yes
- Typical children: `SelectValue`, `SelectIcon`
- Should remain inside `Select`

### `SelectValue`

Current value renderer or placeholder renderer.

- Required: effectively yes in most UI
- Accepts custom children when the selected value needs richer rendering
- With `multiple` it shows only its children once something is selected, so pass the summary, such as `3 selected`
- Should stay inside `SelectCombobox`

### `SelectIcon`

Optional icon of the trigger. It draws no icon of its own: pass one as its children, such as a chevron from any icon set. To write the chevron once, see the [recipe](./index.md#your-own-component).

- Required: no
- Usually placed after `SelectValue`

### `SelectListbox`

Container for selectable options.

- Required: yes
- Should contain one or more `SelectOption` children
- Renders in the top layer via `popover="auto"`, so no portal part is needed
- Handles focus itself: arrow keys move focus through the options, and focus returns to `SelectCombobox` when the list closes

### `SelectOption`

Selectable item registered into the root option model.

- Required: yes
- Must be rendered inside `SelectListbox`
- Value type must match `string | number`

## Optional Parts

### `SelectHiddenSelect`

Hidden native select for form submission and browser form semantics.

- Required: no
- Recommended: yes for native forms
- Omit only when the component is used outside normal form submission
- A pick of the user fires `input` and `change` on it, so `onChange` on the form sees the select
- When an invalid form focuses it, the focus moves to the combobox
- It is `multiple` with the root and holds the label of every option, so browser autofill can fill it

### `SelectIcon`

Optional icon of the trigger. It draws no icon of its own: pass one as its children, such as a chevron from any icon set.

- Required: no
- Usually placed after `SelectValue`

## Composition Order

Typical composition:

1. `Select`
2. `SelectHiddenSelect`
3. `SelectCombobox`
4. `SelectListbox`
5. `SelectOption`

## Valid Composition Patterns

<!-- example: select/minimal-composition.tsx -->
```tsx
import {
  Label,
  Select,
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useId } from 'react';

export default function MinimalComposition() {
  const id = useId();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor={id}>Interface language</Label>
      <Select defaultValue='en'>
        <SelectHiddenSelect name='language' />
        <SelectCombobox id={id}>
          <SelectValue placeholder='Choose a language' />
          <SelectIcon><ChevronDownIcon /></SelectIcon>
        </SelectCombobox>
        <SelectListbox>
          <SelectOption value='en'>English</SelectOption>
          <SelectOption value='de'>Deutsch</SelectOption>
          <SelectOption value='es'>Español</SelectOption>
          <SelectOption value='ja'>日本語</SelectOption>
        </SelectListbox>
      </Select>
    </div>
  );
}
```
<!-- /example -->

Every part in its place: the `Label` names the trigger through its `id`, and `SelectHiddenSelect` with a `name` submits the value with the form. Leave out only the hidden select when the value never goes through a form.

## Invalid Composition Patterns

### `SelectOption` outside `SelectListbox`

This breaks option registration and keyboard navigation.

### `SelectValue` outside `SelectCombobox`

This breaks the trigger composition contract and makes the selected value placement ambiguous.

### Child parts outside `Select`

The public parts rely on root context. Rendering them outside `Select` breaks behavior.

### Search input without disabling typeahead

If a text input is rendered inside `SelectListbox`, built-in typeahead should usually be disabled with `typeahead={false}`.
