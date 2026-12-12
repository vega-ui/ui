# FileField Examples

## Basic

### Basic: a contract in a field

`FileFieldTrigger`, `FileFieldValue` and `FileFieldClear` inside a `TextField` look like a text field with a button flush at its start. `id` goes on `FileFieldInput`, so the `Label` finds the real input, and the clear button shows only while a file is chosen.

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

## Controlled/Stateful

### Controlled/Stateful: profile photo with a preview

`onChangeFiles` keeps the chosen photo in state, and an object URL of it feeds the avatar. The URL is revoked when the photo changes or the component goes away.

<!-- example: file-field/profile-photo.tsx -->
```tsx
import { Avatar, AvatarFallback, AvatarImage, FileField, FileFieldInput, FileFieldTrigger, Text } from '@vega-ui/react';
import { useEffect, useState } from 'react';

export default function ProfilePhoto() {
  const [photo, setPhoto] = useState<File | undefined>();
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!photo) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Avatar size='xl' aria-hidden='true'>
        {preview && <AvatarImage src={preview} alt='' />}
        <AvatarFallback>JL</AvatarFallback>
      </Avatar>
      <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-3)', minWidth: 0, flex: 1 }}>
        <Text textStyle='label'>Profile photo</Text>
        <FileField accept='image/*' onChangeFiles={(files) => setPhoto(files[0])}>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput name='photo' />
            {photo ? 'Change photo' : 'Upload photo'}
          </FileFieldTrigger>
        </FileField>
        <Text textStyle='caption' style={{ color: 'var(--label-secondary)', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {photo ? photo.name : 'JPG, PNG or GIF'}
        </Text>
      </div>
    </div>
  );
}
```
<!-- /example -->

## Form/Integration

### Form/Integration: resume of a job application

The resume is `required`: a submit without it focuses the input inside the field, and the `TextField` shows the error once the user has tried. A reset empties the field, and `FormData` holds the file under `resume`.

<!-- example: file-field/job-application.tsx -->
```tsx
import {
  Button,
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  HelperText,
  Icon,
  Label,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { FormEvent, useId, useState } from 'react';

export default function JobApplication() {
  const id = useId();
  const [status, setStatus] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const resume = data.get('resume') as File;
    setStatus(`Sending the application of ${data.get('name')} with ${resume.name}…`);
  };

  return (
    <form onSubmit={onSubmit} onReset={() => setStatus('')} style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={`${id}-name`}>Full name</Label>
        <TextField>
          <TextFieldInput id={`${id}-name`} name='name' autoComplete='name' required />
        </TextField>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={`${id}-resume`}>Resume</Label>
        <FileField accept='.pdf,.doc,.docx'>
          <TextField>
            <FileFieldTrigger variant='secondary' appearance='ghost'>
              <FileFieldInput id={`${id}-resume`} name='resume' required aria-describedby={`${id}-hint`} />
              Choose file
            </FileFieldTrigger>
            <FileFieldValue placeholder='No file chosen' />
            <FileFieldClear square aria-label='Clear resume'>
              <Icon size='xs'><XIcon /></Icon>
            </FileFieldClear>
          </TextField>
        </FileField>
        <HelperText id={`${id}-hint`}>PDF or Word document.</HelperText>
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-4)', justifyContent: 'flex-end' }}>
        <Button type='reset' size='sm' variant='secondary' appearance='ghost'>Reset</Button>
        <Button type='submit' size='sm'>Apply</Button>
      </div>
      <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>{status}</Text>
    </form>
  );
}
```
<!-- /example -->

### Form/Integration: receipts of an expense claim

A trigger alone takes several images and PDFs, and the list under it is your own markup from `onChangeFiles`: an [Attachment](../attachment/) for each receipt, with a thumbnail of each image and the size from `formatFileSize`.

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

## Layout/Overlay

### Layout/Overlay: drop and paste area for product photos

A `FileFieldTarget`, the [FileTarget](../file-target/) of the field, takes images dropped on it or pasted while the focus is on the trigger, and puts them into the input. The trigger inside it keeps the click and the keyboard path to the picker. Files that are not images go to `onRejectFiles` of the target, and the helper text names them. The dashed look is the CSS of the example, on `data-dragging` and `data-rejecting`.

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

### Layout/Overlay: attachments of a chat message

A square trigger shows an icon alone, so the name goes on the input with `aria-label`. The input has no `name` and only picks: each choice is added to the attachments in state and the input is cleared, so the user can pick more files, remove one of them and pick the same file again. Each file is an [Attachment](../attachment/) with its remove button.

<!-- example: file-field/chat-composer.tsx -->
```tsx
import { Attachment, AttachmentImage, AttachmentThumbnail, Button, FileField, FileFieldInput, FileFieldTrigger, Icon, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { FileIcon, PaperclipIcon, SendIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CSSProperties, FormEvent, useRef, useState } from 'react';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface ChosenFile {
  id: string
  file: File
}

export default function ChatComposer() {
  const input = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<readonly ChosenFile[]>([]);
  const [status, setStatus] = useState('');

  const attach = (files: readonly File[]) => {
    if (files.length === 0) return;

    setAttachments((current) => [...current, ...files.map((file) => ({ id: crypto.randomUUID(), file }))]);
    if (input.current) {
      input.current.value = '';
      input.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const remove = (id: string) => {
    setAttachments((current) => current.filter((attachment) => attachment.id !== id));
    input.current?.focus();
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const count = attachments.length;
    setStatus(`Sending the message with ${count} attachment${count === 1 ? '' : 's'}…`);
    setAttachments([]);
    event.currentTarget.reset();
  };

  return (
    <form onSubmit={send} style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 380 }}>
      {attachments.length > 0 && (
        <ul aria-label='Attachments' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {attachments.map(({ id, file }) => (
            <Attachment key={id} asChild>
              <li>
                <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                  <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                  <Text textStyle='caption' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatFileSize(file.size, 'en-US')}</Text>
                </div>
                <Button type='button' square size='sm' variant='secondary' appearance='ghost' style={smallButton} aria-label={`Remove ${file.name}`} onClick={() => remove(id)}>
                  <Icon size='xs' strokeWidth={2.5}><XIcon /></Icon>
                </Button>
              </li>
            </Attachment>
          ))}
        </ul>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
        <FileField multiple onChangeFiles={attach}>
          <FileFieldTrigger square size='sm' variant='secondary' appearance='transparent'>
            <FileFieldInput ref={input} aria-label='Attach files' />
            <Icon><PaperclipIcon /></Icon>
          </FileFieldTrigger>
        </FileField>
        <TextField size='sm' style={{ flex: 1 }}>
          <TextFieldInput name='message' aria-label='Message' placeholder='Write a message' />
        </TextField>
        <Button type='submit' square size='sm' aria-label='Send'>
          <Icon><SendIcon /></Icon>
        </Button>
      </div>
      <Text textStyle='caption' role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
    </form>
  );
}
```
<!-- /example -->

## Error

### Error: images over the size limit

`accept` only filters the picker, so the sizes are checked in `onChangeFiles`. A message from `setCustomValidity` blocks the submit of the form, `aria-invalid` marks the input and each attachment that is too large, and the helper text names them.

<!-- example: file-field/size-limit.tsx -->
```tsx
import { Attachment, AttachmentImage, AttachmentThumbnail, FileField, FileFieldInput, FileFieldTrigger, HelperText, Icon, Label, Text } from '@vega-ui/react';
import { ImageIcon, UploadIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { useId, useRef, useState } from 'react';

const LIMIT = 2_000_000;

export default function SizeLimit() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<readonly File[]>([]);

  const large = files.filter((file) => file.size > LIMIT);
  const error = large.length === 0 ? '' : `${large.map((file) => file.name).join(', ')} ${large.length === 1 ? 'is' : 'are'} over 2 MB.`;

  const check = (chosen: readonly File[]) => {
    const tooLarge = chosen.some((file) => file.size > LIMIT);
    input.current?.setCustomValidity(tooLarge ? 'Choose images up to 2 MB each.' : '');
    setFiles(chosen);
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Screenshots</Label>
      <FileField accept='image/*' multiple onChangeFiles={check}>
        <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
          <FileFieldInput
            ref={input}
            id={id}
            name='screenshots'
           
           
            aria-invalid={error !== '' || undefined}
            aria-describedby={`${id}-hint`}
          />
          <Icon size='xs'><UploadIcon /></Icon>
          Choose images
        </FileFieldTrigger>
      </FileField>
      {files.length > 0 && (
        <ul aria-label='Chosen screenshots' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {files.map((file, index) => (
            <Attachment key={index} asChild aria-invalid={file.size > LIMIT || undefined}>
              <li>
                <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><ImageIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                  <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                  <Text textStyle='caption' style={{ color: file.size > LIMIT ? 'var(--color-error)' : 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                    {formatFileSize(file.size, 'en-US')}
                  </Text>
                </div>
              </li>
            </Attachment>
          ))}
        </ul>
      )}
      <HelperText id={`${id}-hint`} invalid={error !== ''}>{error || 'Images up to 2 MB each.'}</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Disabled

### Disabled: files of an archived request

`disabled` on `FileField` disables the input, and the `TextField` around it shows the disabled look; the helper text tells why.

<!-- example: file-field/archived-request.tsx -->
```tsx
import { FileField, FileFieldInput, FileFieldTrigger, FileFieldValue, HelperText, Label, TextField } from '@vega-ui/react';
import { useId } from 'react';

export default function ArchivedRequest() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Contract</Label>
      <FileField accept='.pdf' disabled>
        <TextField>
          <FileFieldTrigger variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='contract' aria-describedby={`${id}-hint`} />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' />
        </TextField>
      </FileField>
      <HelperText id={`${id}-hint`}>The request is archived, so its files can no longer change.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Edge

### Edge: sizes in the language of the page

`formatFileSize` formats the size with `Intl` in the locale you pass, here German with a decimal comma, like `1,2 MB`.

<!-- example: file-field/localized-sizes.tsx -->
```tsx
import { Attachment, AttachmentImage, AttachmentThumbnail, FileField, FileFieldInput, FileFieldTrigger, Icon, Label, Text } from '@vega-ui/react';
import { FileIcon, UploadIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { useId, useState } from 'react';

export default function LocalizedSizes() {
  const id = useId();
  const [files, setFiles] = useState<readonly File[]>([]);

  return (
    <div lang='de' style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Unterlagen</Label>
      <FileField multiple onChangeFiles={setFiles}>
        <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
          <FileFieldInput id={id} name='unterlagen' />
          <Icon size='xs'><UploadIcon /></Icon>
          Dateien auswählen
        </FileFieldTrigger>
      </FileField>
      {files.length > 0 && (
        <ul aria-label='Ausgewählte Unterlagen' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {files.map((file, index) => (
            <Attachment key={index} asChild>
              <li>
                <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                  <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                  <Text textStyle='caption' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatFileSize(file.size, 'de-DE')}</Text>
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
