# FileField

## Doc Profile

`advanced interactive`

## Summary

`FileField` is the native `<input type="file">` with parts you compose and style. The real input, `FileFieldInput`, sits visually hidden inside `FileFieldTrigger`, a `<label>` that looks like a [Button](../button/): a click on it opens the browser picker without any script, and the input is the one Tab stop. The input holds the files, submits them with its form and takes part in `required` validation and form reset like any file input. Around it you add what you need: `FileFieldValue` shows the names of the files and `FileFieldClear` empties the input, both inside a [TextField](../text-field/) for the look of a field. `FileField` reads the files and reports them with `onChangeFiles`. To take files dropped or pasted as well, put a `FileFieldTarget`, a [FileTarget](../file-target/) of the field, inside it: it writes the files it accepts into the input. To show the chosen files one by one, render an [Attachment](../attachment/) for each.

## Imports

```tsx
import {
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  type FileFieldClearProps,
  type FileFieldInputProps,
  type FileFieldProps,
  type FileFieldTriggerProps,
  type FileFieldValueProps,
} from '@vega-ui/react';
```

## Exported Types

- `FileFieldProps`
- `FileFieldTriggerProps`
- `FileFieldInputProps`
- `FileFieldValueProps`
- `FileFieldClearProps`

## Minimal Composition

The look of a field: the trigger, the names of the files and a clear button inside a `TextField`, which shows the error and the disabled state of the input.

<!-- example: file-field/minimal-composition.tsx -->
```tsx
import { FileField, FileFieldClear, FileFieldInput, FileFieldTrigger, FileFieldValue, Icon, Label, TextField } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { useId } from 'react';

export default function MinimalComposition() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Contract</Label>
      <FileField accept='.pdf'>
        <TextField>
          <FileFieldTrigger variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='contract' />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' />
          <FileFieldClear square aria-label='Clear contract'>
            <Icon size='xs'><XIcon /></Icon>
          </FileFieldClear>
        </TextField>
      </FileField>
    </div>
  );
}
```
<!-- /example -->

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own, with your icon set and your wording, and import that component everywhere. `MyFileField` passes `accept`, `multiple` and `disabled` to `FileField`, the rest of its props to the native `FileFieldInput`, and names its clear button with `clearLabel`. See [Component recipes](../../recipes.md).

<!-- example: file-field/recipe.tsx -->
```tsx
import {
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  Icon,
  Label,
  TextField,
  type FileFieldInputProps,
  type FileFieldProps,
} from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { ReactNode, useId } from 'react';

interface MyFileFieldProps extends FileFieldInputProps {
  trigger: ReactNode
  clearLabel: string
  placeholder?: string
  accept?: FileFieldProps['accept']
  multiple?: FileFieldProps['multiple']
  disabled?: FileFieldProps['disabled']
  onChangeFiles?: FileFieldProps['onChangeFiles']
}

export function MyFileField({ trigger, clearLabel, placeholder, accept, multiple, disabled, onChangeFiles, ...props }: MyFileFieldProps) {
  return (
    <FileField accept={accept} multiple={multiple} disabled={disabled} onChangeFiles={onChangeFiles}>
      <TextField>
        <FileFieldTrigger variant='secondary' appearance='ghost'>
          <FileFieldInput {...props} />
          {trigger}
        </FileFieldTrigger>
        <FileFieldValue placeholder={placeholder} />
        <FileFieldClear square aria-label={clearLabel}>
          <Icon size='xs'><XIcon /></Icon>
        </FileFieldClear>
      </TextField>
    </FileField>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Portfolio</Label>
      <MyFileField
        id={id}
        name='portfolio'
        accept='.pdf'
        trigger='Choose file'
        placeholder='No file chosen'
        clearLabel='Clear portfolio'
      />
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `FileField`: the root that reads the files of its input
- `FileFieldTrigger`: the `<label>` the user clicks, styled like a Button
- `FileFieldInput`: the native file input inside the trigger

## Optional Parts

- `FileFieldValue`: the names of the files, or a placeholder while there are none
- `FileFieldClear`: the button that empties the input
- `FileFieldTarget`: the area that writes dropped and pasted files into the input

## Composition Order

1. `FileField`
2. `TextField` for the look of a field, a `FileFieldTarget` for an area that takes dropped and pasted files, or neither for a button alone
3. `FileFieldTrigger`, with `FileFieldInput` and the text or the icon of the trigger
4. `FileFieldValue`, then `FileFieldClear`

## Variants

- One file or many through `multiple` on `FileField`, the kinds the picker offers through `accept` on it, and the camera on phones through `capture` on `FileFieldInput`. A `FileFieldTarget` follows `accept` and `multiple` of the field.
- A button alone, a field inside a `TextField`, or a `FileFieldTarget` with the trigger inside it
- Size, color and fill of the trigger through `size`, `variant` and `appearance`, like a Button; inside a `TextField` the size follows the field and the trigger sits flush with its edge. An icon alone through `square`, with `aria-label` on the input.
- Disabled through `disabled` on `FileField`: the input, the trigger, the value, the clear button and a `FileFieldTarget`
- Required and invalid through `required`, `aria-invalid` and `setCustomValidity` on `FileFieldInput`, like a native file input
- Files the form submits: `name` on the input, the input keeps them. Files you upload at once: no `name`, your state keeps them, see [Patterns](./patterns.md)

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

- `onChangeFiles` runs when the user chooses files, when a `FileFieldTarget` puts dropped or pasted files into the input, when `FileFieldClear` empties the input, and with `[]` when a form reset empties it. Choosing the same files again, or closing the picker without a choice, reports nothing.
- A new choice, drop or paste replaces the files, like a native file input. To add files to the ones already chosen, keep them in your state.
- Files dropped or pasted on a `FileFieldTarget` that `accept` does not match go to its `onRejectFiles`, and the rest go into the input. When the input takes one file and several come, all of them go to `onRejectFiles`.
- `accept` filters the picker, not the files: some platforms let the user pick any file. Check the type and the size in `onChangeFiles`.
- The input cannot drop one of its files, like a native file input: `FileFieldClear` empties it. When the user should remove files one by one, keep them in your state, upload them with your code and leave `name` off the input.
- There is no controlled `files`: a file input is filled by the user, so the input stays the source of truth.

## Common Mistakes

- Placing `FileFieldInput` outside `FileFieldTrigger`: the click on the trigger then opens nothing, and the input shows up as a bare native control.
- A `FileFieldTarget` without a trigger: dragging is for pointer users only, so keyboard and screen reader users need the trigger to choose files.
- Hiding the input yourself with `display: none`: it leaves the Tab order and a required field cannot show its message. The input is already visually hidden.
- A `FileFieldClear` without a name: it draws no label of its own, so give it `aria-label`, like "Clear resume".
- Reading the files for the submit from your state only: the input has them, so `new FormData(form)` already holds them under its `name`.
