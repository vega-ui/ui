# FileTarget

## Doc Profile

`advanced interactive`

## Summary

`FileTarget` takes the files the user drops on it or pastes while the focus is inside it. It draws nothing of its own: any element becomes a target, a whole chat window, the body of a message, the preview of an avatar or a dashed area in a form. While files are dragged over it, it marks itself with `data-dragging` when it can take them and with `data-rejecting` when it cannot, and the pointer shows whether a drop is allowed. The files it takes go to `onAcceptFiles`, the rest to `onRejectFiles`.

Dragging is never the only way: keep a [FileField](../file-field/) next to it, so the files can be chosen with a click or the keyboard. To put the files into the input of a `FileField`, as a drop on a native file input does, use [FileFieldTarget](../file-field/api.md#filefieldtarget), the target of the field: it follows `accept`, `multiple` and `disabled` of the field.

## Imports

```tsx
import { FileTarget, type FileTargetProps } from '@vega-ui/react';
```

## Exported Types

- `FileTargetProps`

## Minimal Composition

A dashed area in a form, with the trigger of a field inside the target; both put the files into the same state. The look comes from the classes of the example, see [Styling](./styling.md).

<!-- example: file-target/minimal-composition.tsx -->
```tsx
import { FileField, FileFieldInput, FileFieldTrigger, FileTarget, Icon, Label, Text } from '@vega-ui/react';
import { UploadIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';
import './examples.css';

export default function MinimalComposition() {
  const id = useId();
  const [photos, setPhotos] = useState<readonly File[]>([]);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Product photos</Label>
      <FileTarget className='fileTargetArea' accept='image/*' multiple onAcceptFiles={setPhotos}>
        <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><UploadIcon /></Icon>
        <Text textStyle='body-sm'>Drop or paste images here, or</Text>
        <FileField accept='image/*' multiple onChangeFiles={setPhotos}>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} />
            Browse
          </FileFieldTrigger>
        </FileField>
        <Text textStyle='caption' style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--label-secondary)' }}>
          {photos.length === 0 ? 'PNG, JPG or GIF' : photos.map((photo) => photo.name).join(', ')}
        </Text>
      </FileTarget>
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `FileTarget`: the element that takes dropped and pasted files

## Optional Parts

- A `FileFieldTrigger` inside it or next to it, the way to choose files without dragging

## Composition Order

1. `FileTarget`
2. The content of the target, with `FileFieldTrigger` and `FileFieldInput` among it

## Variants

- `FileTarget`: the files go to `onAcceptFiles`, and your state keeps them. [FileFieldTarget](../file-field/api.md#filefieldtarget): the files go into the input of the field, so the form submits them and `onChangeFiles` of the field reports them.
- Any element through `asChild`: a `section`, a `form` or a list item becomes the target without a wrapper.
- The kinds of files through `accept`, one file or many through `multiple`, like on a native file input.
- Disabled through `disabled`: drags pass over it and a paste inside it pastes as usual.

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
- In a [FileFieldTarget](../file-field/api.md#filefieldtarget), a drop or a paste replaces the files of the input, like a new choice in the picker. To add files to the ones already there, keep them in your state, see [Patterns](./patterns.md).

## Common Mistakes

- A target with no `FileFieldTrigger` inside or next to it: keyboard, screen reader and touch users cannot drag files, so they cannot give any.
- Styling the target only by `:hover` or by a class of your own: use `[data-dragging]` and `[data-rejecting]`, which follow the drag.
- Showing the rejected files only in color: report them in text, like a `HelperText` with `aria-live`.
- Expecting `accept` to stop a file: it sorts what the user drops or pastes, but check the type and the size of the files you take before you upload them.
- Using `FileTarget` where the input of a `FileField` should take the files: it only reports them with `onAcceptFiles`. Use [FileFieldTarget](../file-field/api.md#filefieldtarget).
