# FileTarget

## Doc Profile

`advanced interactive`

## Summary

`FileTarget` takes the files the user drops on it or pastes while the focus is inside it. It draws nothing of its own: any element becomes a target, a whole chat window, the body of a message, the preview of an avatar or a dashed area in a form. While files are dragged over it, it marks itself with `data-dragging` when it can take them and with `data-rejecting` when it cannot, and the pointer shows whether a drop is allowed. The files it takes go to `onAcceptFiles`, the rest to `onRejectFiles`.

Dragging is never the only way: keep a [FileField](../file-field/) next to it, so the files can be chosen with a click or the keyboard. Inside a `FileField`, the target follows `accept` and `multiple` of the input and puts the files it takes into the input, as a drop on a native file input does.

## Imports

```tsx
import { FileTarget, type FileTargetProps } from '@vega-ui/react';
```

## Exported Types

- `FileTargetProps`

## Minimal Composition

A dashed area in a form: the target inside a `FileField`, with the trigger of the field inside the target. The look comes from the classes of the example, see [Styling](./styling.md).

<!-- example: file-target/minimal-composition.tsx -->
```tsx
import { FileField, FileFieldInput, FileFieldTrigger, FileFieldValue, FileTarget, Icon, Label, Text } from '@vega-ui/react';
import { UploadIcon } from '@vega-ui/icons';
import { useId } from 'react';
import './examples.css';

export default function MinimalComposition() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Product photos</Label>
      <FileField>
        <FileTarget className='fileTargetArea'>
          <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><UploadIcon /></Icon>
          <Text size={2}>Drop or paste images here, or</Text>
          <FileFieldTrigger size='xs' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='photos' accept='image/*' multiple />
            Browse
          </FileFieldTrigger>
          <FileFieldValue placeholder='PNG, JPG or GIF' style={{ maxWidth: '100%', textAlign: 'center', color: 'var(--label-secondary)' }} />
        </FileTarget>
      </FileField>
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `FileTarget`: the element that takes dropped and pasted files

## Optional Parts

- `FileField` around it, when the files go into a file input
- A `FileFieldTrigger` inside it or next to it, the way to choose files without dragging

## Composition Order

1. `FileField`, when the files go into its input
2. `FileTarget`
3. The content of the target, with `FileFieldTrigger` and `FileFieldInput` among it

## Variants

- Inside a `FileField`: the files go into the input, so the form submits them and `onChangeFiles` of the field reports them. Outside one: the files go to `onAcceptFiles`, and your state keeps them.
- Any element through `asChild`: a `section`, a `form` or a list item becomes the target without a wrapper.
- The kinds of files through `accept`, one file or many through `multiple`, like on a native file input. Inside a `FileField` both default to those of its `FileFieldInput`.
- Disabled through `disabled`, or through `disabled` of the `FileField` around it: drags pass over it and a paste inside it pastes as usual.

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)
- [FileField](../file-field/)
- [Attachment](../attachment/)

## Edge Cases

- While files are dragged the browser tells only their MIME types, not their names. The target marks them `data-rejecting` only when none of the types can match `accept`; an `accept` with extensions, like `.pdf`, or a browser that reports no type, waits for the drop, which sorts the files by name and type.
- Over a target that rejects the files, the pointer shows that a drop is not allowed and the browser does not drop them, so `onRejectFiles` reports only the files that came by a drop or a paste.
- Without `multiple`, several files are rejected whole, while dragged and when dropped or pasted, like a native file input that takes one file.
- A paste takes the files of the clipboard only. A paste of text, inside a text field in the target, goes on as usual. A copied image of a web page comes as a file, so the target takes it instead of the text.
- A paste reaches the target only while the focus is inside it: in a text field, on a button or on the target itself with `tabIndex`.
- Inside a `FileField`, a drop or a paste replaces the files of the input, like a new choice in the picker. To add files to the ones already there, keep them in your state, see [Patterns](./patterns.md).

## Common Mistakes

- A target with no `FileFieldTrigger` inside or next to it: keyboard, screen reader and touch users cannot drag files, so they cannot give any.
- Styling the target only by `:hover` or by a class of your own: use `[data-dragging]` and `[data-rejecting]`, which follow the drag.
- Showing the rejected files only in color: report them in text, like a `HelperText` with `aria-live`.
- Expecting `accept` to stop a file: it sorts what the user drops or pastes, but check the type and the size of the files you take before you upload them.
- Putting the target outside the `FileField` whose input should take the files: outside it, the target only reports them with `onAcceptFiles`.
