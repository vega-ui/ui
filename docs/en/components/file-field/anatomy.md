# FileField Anatomy

## Overview

`FileField` is a native file input in a `<label>` that looks like a button, with optional parts around it: the names of the files and a clear button. The input holds the files; the root reads them on every `change`, clear and form reset and reports them with `onChangeFiles`. A `FileFieldTarget` inside the field adds drop and paste: it writes the files it accepts into the input.

## Required Parts

### `FileField`

Renders `<div>` around the parts. It holds no value of its own: it reads the files of its `FileFieldInput` and reports them with `onChangeFiles`. `accept`, `multiple` and `disabled` on it reach the input and every part, so a `FileFieldTarget` sorts files the same way as the picker from the first render.

### `FileFieldTrigger`

Renders `<label>` with the classes of a [Button](../button/), so it takes `size`, `variant`, `appearance` and `square`. A click on a label opens the picker of the input inside it, so the trigger needs no script. It draws the focus ring of the input with `:has(:focus-visible)` and the disabled look with `:has(input:disabled)`. Its text names the input. Inside a `TextField` its size follows the field, so it sits flush with the edge of the field.

### `FileFieldInput`

Renders the native `<input type="file">`, visually hidden but still focusable. Place it inside `FileFieldTrigger`. It takes `capture`, `required`, `name` and `form` like the native input and the `accept`, `multiple` and `disabled` of the `FileField`, holds the chosen files and submits them with its form.

## Optional Parts

### `FileFieldValue`

Renders `<span>` with the names of the files joined with commas, as a native file input shows them next to its button, or its `placeholder` while there are none, marked with `data-placeholder`. A long text ends with an ellipsis. It takes the padding and the text size of the size of a `TextField` around it, `md` outside one.

### `FileFieldClear`

Renders a [Button](../button/) that empties the input, like setting the value of a native file input to an empty string, and moves the focus to the input. It is `hidden` while the input holds no files. Inside a `TextField` it is a transparent button of the field's size. Pass its glyph as children and its name with `aria-label`.

### `FileFieldTarget`

A [FileTarget](../file-target/) that writes the files dropped or pasted on it into the input, with `input` and `change` events. It takes `accept`, `multiple` and `disabled` of the `FileField`. Put the trigger inside it or next to it.

## Composition Order

1. `FileField`
2. `TextField` or `FileFieldTarget`, when you use one
3. `FileFieldTrigger`
4. `FileFieldInput`
5. `FileFieldValue`
6. `FileFieldClear`

## Valid Composition Patterns

The look of a field, inside a `TextField`:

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

A `FileFieldTarget` that takes dropped and pasted photos, with the trigger inside it and the photos shown as [Attachment](../attachment/) rows:

<!-- example: file-field/photo-drop-zone.tsx -->
```tsx
import { Attachment, AttachmentImage, AttachmentThumbnail, FileField, FileFieldInput, FileFieldTarget, FileFieldTrigger, HelperText, Icon, Text } from '@vega-ui/react';
import { ImageIcon, ImageUpIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { useId, useState } from 'react';
import './examples.css';

export default function PhotoDropZone() {
  const id = useId();
  const [photos, setPhotos] = useState<readonly File[]>([]);
  const [rejected, setRejected] = useState<readonly File[]>([]);

  const change = (files: readonly File[]) => {
    setPhotos(files);
    setRejected([]);
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 360 }}>
      <FileField accept='image/*' multiple onChangeFiles={change}>
        <FileFieldTarget className='photoTarget' onRejectFiles={setRejected}>
          <Icon size='lg'><ImageUpIcon /></Icon>
          <Text textStyle='body-sm'>Drop or paste product photos here, or</Text>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput name='photos' aria-describedby={`${id}-hint`} />
            Browse photos
          </FileFieldTrigger>
        </FileFieldTarget>
      </FileField>
      <HelperText id={`${id}-hint`} invalid={rejected.length > 0} aria-live='polite'>
        {rejected.length > 0 ? `Not an image: ${rejected.map((file) => file.name).join(', ')}.` : 'Images only, as many as you like.'}
      </HelperText>
      {photos.length > 0 && (
        <ul aria-label='Chosen photos' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {photos.map((photo, index) => (
            <Attachment key={index} asChild>
              <li>
                <AttachmentThumbnail><AttachmentImage file={photo} alt='' /><Icon><ImageIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                  <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{photo.name}</Text>
                  <Text textStyle='caption' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatFileSize(photo.size, 'en-US')}</Text>
                </div>
              </li>
            </Attachment>
          ))}
        </ul>
      )}
    </div>
  );
}
```
<!-- /example -->

A trigger alone, with a list of attachments of your own from `onChangeFiles`:

<!-- example: file-field/expense-receipts.tsx -->
```tsx
import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  Button,
  FileField,
  FileFieldInput,
  FileFieldTrigger,
  Icon,
  Label,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { FileTextIcon, PaperclipIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { FormEvent, useId, useState } from 'react';

export default function ExpenseReceipts() {
  const id = useId();
  const [receipts, setReceipts] = useState<readonly File[]>([]);
  const [status, setStatus] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const count = data.getAll('receipts').length;
    setStatus(`Submitting "${data.get('purpose')}" with ${count} receipt${count === 1 ? '' : 's'}…`);
  };

  return (
    <form onSubmit={onSubmit} onReset={() => setStatus('')} style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={`${id}-purpose`}>Purpose</Label>
        <TextField>
          <TextFieldInput id={`${id}-purpose`} name='purpose' placeholder='Client dinner in Berlin' required />
        </TextField>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={`${id}-receipts`}>Receipts</Label>
        <FileField accept='image/*,.pdf' multiple onChangeFiles={setReceipts}>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput id={`${id}-receipts`} name='receipts' required />
            <Icon size='xs'><PaperclipIcon /></Icon>
            Attach receipts
          </FileFieldTrigger>
        </FileField>
        {receipts.length > 0 && (
          <ul aria-label='Chosen receipts' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
            {receipts.map((file, index) => (
              <Attachment key={index} asChild>
                <li>
                  <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
                  <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                    <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                    <Text textStyle='caption' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatFileSize(file.size, 'en-US')}</Text>
                  </div>
                </li>
              </Attachment>
            ))}
          </ul>
        )}
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-4)', justifyContent: 'flex-end' }}>
        <Button type='reset' size='sm' variant='secondary' appearance='ghost'>Reset</Button>
        <Button type='submit' size='sm'>Submit claim</Button>
      </div>
      <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>{status}</Text>
    </form>
  );
}
```
<!-- /example -->

## Invalid Composition Patterns

### Input outside the trigger

The trigger is a `<label>`: it opens the picker of the input inside it. With the input elsewhere a click on the trigger does nothing, and the input is a bare native control.

### A `FileFieldTarget` without a trigger

A `FileFieldTarget` takes no focus of its own and opens no picker. Without a trigger, only users who can drag files, or paste them, reach the field.

### A button inside the trigger

The trigger is already the control: a `<button>` inside a `<label>` takes the click for itself and adds a second Tab stop. Put `FileFieldClear` next to the trigger, not inside it.

### Two inputs in one field

`FileField` reads one input. For two sets of files, like a passport and a proof of address, use two fields.
