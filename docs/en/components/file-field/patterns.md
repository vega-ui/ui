# FileField Patterns

## A File In A Form

When to use:

- A form asks for one document next to other fields, like a resume, a contract or a certificate.

Composition notes:

- Put `FileFieldTrigger`, `FileFieldValue` and `FileFieldClear` inside a `TextField`, so the field lines up with the text fields around it and shows their error and disabled look.
- Put `accept` on `FileField`, `name` and `required` on `FileFieldInput`, and let the form submit the file.
- Name the clear button after the field, like "Clear resume".

Trade-offs:

- The value shows the names, not the sizes or the thumbnails; for those, build a list of your own from `onChangeFiles`.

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

## Files Dropped On An Area

When to use:

- The user is likely to have the files open in another window, like photos of a product or a batch of scans, and a large target saves a trip through the picker.

Composition notes:

- Put a `FileFieldTarget` inside `FileField` and the trigger inside the target, with a short line about what to drop or paste. The files it accepts go into the input.
- Keep `accept` and `multiple` on the input: the target follows them.
- The target draws nothing: give it a look of your own with `data-dragging` and `data-rejecting`, see [Styling](./styling.md).
- Show the files its `onRejectFiles` reports in text next to it, and clear the message on the next change.
- Show the chosen files as [Attachment](../attachment/) rows, with a thumbnail of each image.

Trade-offs:

- Dragging is for pointer users only, and the dragged-over look is visual only: the trigger inside the target stays the way for everyone else. A paste works while the focus is inside the target, on the trigger for example.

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

## Attachments Uploaded At Once

When to use:

- Files are uploaded as soon as the user picks them, with a progress, an error and a remove button for each, like attachments of a message or of a ticket.

Composition notes:

- Leave `name` off the input: the form does not submit these files, your code uploads them.
- In `onChangeFiles`, add the files to your state and clear the input through its `ref` with `input.value = ''`, so the next choice adds to the list and the same file can be picked again. Then dispatch a `change` event on the input: setting the value fires none, and the field learns from it that the input is empty, so a `FileFieldValue` and a `FileFieldClear` show it and a form reset reports nothing. `onChangeFiles` gets no files for it; skip them.
- Render the list from your state, an [Attachment](../attachment/) for each file; each remove button takes the file out of the state and cancels its upload, and is named after the file, like "Remove report.pdf".
- Make the composer a [FileTarget](../file-target/) with `onAcceptFiles` when files may be dropped or pasted on it too, and add them to your state there.

Trade-offs:

- The input no longer holds the files, so `required` and the form reset do not see them: check the list in your submit handler and clear it yourself.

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

## A Picture With A Preview

When to use:

- A profile, a product or a post asks for one image and shows it at once.

Composition notes:

- Use one file, `accept='image/*'`, and keep the file from `onChangeFiles` in state.
- Create an object URL for the preview in an effect and revoke it in its cleanup.
- Change the trigger text once a picture is chosen, like "Change photo".

Trade-offs:

- An object URL shows the file as it is; crop, resize and compress on the server or with a library of your own before you upload.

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
