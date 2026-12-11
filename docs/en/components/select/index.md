# Select

## Doc Profile

`advanced interactive`

## Summary

`Select` is a [compound component](../../glossary.md#compound-component) built from a root state container plus exported child parts for trigger, value, options, and native [form participation](../../glossary.md#form-participation). `SelectListbox` renders in the browser top layer via `popover="auto"`, so it is never clipped by `overflow` or covered by a modal dialog. It is the field-oriented choice of one value, or of several with `multiple`, not a generic floating-content primitive.

## Imports

```tsx
import {
  Select,
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  type SelectProps,
  type SelectSize,
  type SelectVariant,
} from '@vega-ui/react';
```

## Exported Types

- `SelectProps<V extends string | number = string, M extends boolean = false>`
- `SelectSize = 'sm' | 'md' | 'lg' | string`
- `SelectVariant = 'inline' | 'field' | string`

## Minimal Composition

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

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own, with your icon set, and import that component everywhere. `MySelect` passes its props to `Select`, its `id` to the trigger for a `Label`, its `name` to the hidden select, and its children into the list. See [Component recipes](../../recipes.md).

<!-- example: select/recipe.tsx -->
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
  type SelectProps,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useId } from 'react';

interface MySelectProps<Value extends string | number = string> extends SelectProps<Value> {
  name?: string
  placeholder?: string
}

export function MySelect<Value extends string | number = string>({ id, name, placeholder, children, ...props }: MySelectProps<Value>) {
  return (
    <Select {...props}>
      <SelectHiddenSelect name={name} />
      <SelectCombobox id={id}>
        <SelectValue placeholder={placeholder} />
        <SelectIcon><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox>{children}</SelectListbox>
    </Select>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor={id}>Interface language</Label>
      <MySelect id={id} name='language' defaultValue='en' placeholder='Choose a language'>
        <SelectOption value='en'>English</SelectOption>
        <SelectOption value='de'>Deutsch</SelectOption>
        <SelectOption value='ja'>日本語</SelectOption>
      </MySelect>
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `Select`: root state and context provider
- `SelectCombobox`: trigger surface
- `SelectValue`: selected value or placeholder
- `SelectListbox`: options container
- `SelectOption`: selectable option item

## Optional Parts

- `SelectHiddenSelect`: native [form participation](../../glossary.md#form-participation)
- `SelectIcon`: the icon of the trigger, such as a chevron you pass as children

## Composition Order

Typical composition:

1. `Select`
2. `SelectHiddenSelect`
3. `SelectCombobox`
4. `SelectListbox`
5. `SelectOption`

## Variants

- Size: `sm`, `md`, `lg`
- Variant: `field`, `inline`
- State variants: [controlled](../../glossary.md#controlled) value, [controlled](../../glossary.md#controlled) open state, [disabled](../../glossary.md#disabled), [read-only](../../glossary.md#read-only)

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- `disabled` blocks interaction completely; `readOnly` preserves focusability while preventing changes. See [Disabled](../../glossary.md#disabled) and [Read-Only](../../glossary.md#read-only).
- A search field inside `SelectListbox` is not supported: a listbox holds only options and groups. For a field users type into to find an option, use [Combobox](../combobox/).
- Values are typed as `string | number`; object values are not supported by the public API.
- `SelectHiddenSelect` is recommended when the value should participate in native [form participation](../../glossary.md#form-participation).
- If the product needs richer arbitrary overlay content rather than one scalar value, the correct abstraction is usually `Popover` or `Dialog`, not `Select`.

## Common Mistakes

- Passing object values instead of `string` or `number`.
- Forgetting `SelectHiddenSelect` in native form flows.
- Using `readOnly` when the intended behavior is a fully [disabled](../../glossary.md#disabled) control.
