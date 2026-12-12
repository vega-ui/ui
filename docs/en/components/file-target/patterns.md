# FileTarget Patterns

## An Area In A Form

When to use:

- A form takes several files, like product photos or receipts, next to its other fields.

Composition notes:

- Use [FileFieldTarget](../file-field/api.md#filefieldtarget) inside the `FileField`, and put the trigger and the value of the field inside it.
- Put `accept` and `multiple` on `FileField` and `name` on `FileFieldInput`; the target follows them and the form submits the files.
- Say in the text of the area that files can be dropped or pasted, next to the trigger.

Trade-offs:

- A new drop replaces the files of the input, like a new choice in the picker.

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

## Attachments Kept In State

When to use:

- Each file uploads at once, with its own progress, error and remove button, like in a chat or a comment.

Composition notes:

- Use `FileTarget`, take the files with `onAcceptFiles` and add them to your state.
- Call the same function from `onChangeFiles` of the paperclip field, then empty its input, so the next choice adds again.
- Show each file with `Attachment` and `AttachmentThumbnail`, and name each remove button after its file.

Trade-offs:

- Your code uploads, checks and removes the files; a form reset does not clear them.

<!-- example: file-target/chat-window.tsx -->
```tsx
import { Attachment, AttachmentImage, AttachmentThumbnail, Button, FileField, FileFieldInput, FileFieldTrigger, FileTarget, Icon, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { FileIcon, PaperclipIcon, SendIcon, UploadIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CSSProperties, FormEvent, useRef, useState } from 'react';
import './examples.css';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface Draft {
  id: string
  file: File
}

export default function ChatWindow() {
  const input = useRef<HTMLInputElement>(null);
  const message = useRef<HTMLInputElement>(null);
  const [drafts, setDrafts] = useState<readonly Draft[]>([]);
  const [status, setStatus] = useState('');

  const attach = (files: readonly File[]) => {
    if (files.length === 0) return;

    setDrafts((current) => [...current, ...files.map((file) => ({ id: crypto.randomUUID(), file }))]);
    if (input.current) {
      input.current.value = '';
      input.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const remove = (id: string) => {
    setDrafts((current) => current.filter((draft) => draft.id !== id));
    message.current?.focus();
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const count = drafts.length;
    setStatus(`Sending the message with ${count} attachment${count === 1 ? '' : 's'}…`);
    setDrafts([]);
    event.currentTarget.reset();
  };

  return (
    <FileTarget multiple onAcceptFiles={attach} asChild>
      <section
        aria-label='Chat with Mia'
        className='fileTargetChat'
        style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 400, padding: 'var(--spacing-8)', borderRadius: 'var(--radius-6)', backgroundColor: 'var(--fills-tertiary)' }}
      >
        <Text textStyle='body-sm' style={{ justifySelf: 'start', maxWidth: '80%', padding: 'var(--spacing-4) var(--spacing-6)', borderRadius: 'var(--radius-5)', backgroundColor: 'var(--fills-secondary)' }}>
          Could you send me the floor plan and a few photos of the room?
        </Text>
        <form onSubmit={send} style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          {drafts.length > 0 && (
            <ul aria-label='Attachments' style={{ display: 'grid', gap: 'var(--spacing-2)', margin: 0, padding: 0, listStyle: 'none' }}>
              {drafts.map(({ id, file }) => (
                <Attachment key={id} asChild>
                  <li>
                    <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileIcon /></Icon></AttachmentThumbnail>
                    <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                      <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                      <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(file.size, 'en-US')}</Text>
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
              <TextFieldInput ref={message} name='message' aria-label='Message' placeholder='Write a message' />
            </TextField>
            <Button type='submit' square size='sm' aria-label='Send'>
              <Icon><SendIcon /></Icon>
            </Button>
          </div>
          <Text textStyle='caption' role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
        </form>
        <div className='fileTargetDropHint' aria-hidden='true'>
          <Icon size='lg'><UploadIcon /></Icon>
          Drop files to attach them
        </div>
      </section>
    </FileTarget>
  );
}
```
<!-- /example -->

## An Image Well

When to use:

- A profile, a product or a cover takes one image, dropped or pasted on its preview, or chosen with a button.

Composition notes:

- Use [FileFieldTarget](../file-field/api.md#filefieldtarget) in a `FileField` with `accept='image/*'` and no `multiple`; dragging several files shows a forbidden drop.
- Draw the image with `AttachmentThumbnail` from the file of `onChangeFiles`.

Trade-offs:

- A paste reaches the well only while the focus is inside it, on its trigger.

<!-- example: file-target/profile-photo.tsx -->
```tsx
import { AttachmentImage, AttachmentThumbnail, FileField, FileFieldInput, FileFieldTarget, FileFieldTrigger, Icon, Text } from '@vega-ui/react';
import { UserIcon } from '@vega-ui/icons';
import { CSSProperties, useState } from 'react';
import './examples.css';

export default function ProfilePhoto() {
  const [photo, setPhoto] = useState<File | undefined>();

  return (
    <FileField accept='image/*' onChangeFiles={(files) => setPhoto(files[0])}>
      <FileFieldTarget className='fileTargetWell' style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
        <AttachmentThumbnail style={{ '--attachment-thumbnail-size': 'var(--spacing-32)', borderRadius: '50%' } as CSSProperties}>
          <AttachmentImage file={photo} alt='' />
          <Icon size='lg'><UserIcon /></Icon>
        </AttachmentThumbnail>
        <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-3)', minWidth: 0, flex: 1 }}>
          <Text textStyle='label'>Profile photo</Text>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput name='photo' />
            {photo ? 'Change photo' : 'Upload photo'}
          </FileFieldTrigger>
          <Text textStyle='caption' style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--label-secondary)' }}>
            {photo ? photo.name : 'Drop an image here or paste it'}
          </Text>
        </div>
      </FileFieldTarget>
    </FileField>
  );
}
```
<!-- /example -->

## Pasted Screenshots

When to use:

- Users report what they see, like in a support request or a bug report, and take screenshots to the clipboard.

Composition notes:

- Make the whole form the target, so a paste into the message field takes the screenshot, and a paste of text stays text.
- Keep the field of the screenshots in the form, so the user sees what was pasted and can clear it.

Trade-offs:

- A paste that holds both an image and text, like an image copied from a web page, gives the image to the target.

<!-- example: file-target/support-request.tsx -->
```tsx
import { Button, FileField, FileFieldClear, FileFieldInput, FileFieldTarget, FileFieldTrigger, FileFieldValue, HelperText, Icon, Label, Text, TextArea, TextField } from '@vega-ui/react';
import { PaperclipIcon, XIcon } from '@vega-ui/icons';
import { FormEvent, useId, useState } from 'react';

export default function SupportRequest() {
  const id = useId();
  const [status, setStatus] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const files = new FormData(event.currentTarget).getAll('screenshots') as File[];
    const names = files.filter((file) => file.name !== '').map((file) => file.name);
    setStatus(names.length === 0 ? 'Sending the request…' : `Sending the request with ${names.join(', ')}…`);
  };

  return (
    <form onSubmit={onSubmit} onReset={() => setStatus('')} style={{ width: '100%', maxWidth: 380 }}>
      <FileField accept='image/*' multiple>
        <FileFieldTarget style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
            <Label htmlFor={`${id}-message`}>What went wrong?</Label>
            <TextArea id={`${id}-message`} name='message' rows={4} style={{ width: '100%' }} required aria-describedby={`${id}-hint`} />
            <HelperText id={`${id}-hint`}>Paste a screenshot right into the message, or drop it on the form.</HelperText>
          </div>
          <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
            <Label htmlFor={`${id}-screenshots`}>Screenshots</Label>
            <TextField size='sm'>
              <FileFieldTrigger variant='secondary' appearance='ghost'>
                <FileFieldInput id={`${id}-screenshots`} name='screenshots' />
                <Icon size='xs'><PaperclipIcon /></Icon>
                Attach
              </FileFieldTrigger>
              <FileFieldValue placeholder='No screenshots' />
              <FileFieldClear square aria-label='Clear screenshots'>
                <Icon size='xs'><XIcon /></Icon>
              </FileFieldClear>
            </TextField>
          </div>
          <div style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
            <Button type='submit' size='sm'>Send request</Button>
            <Button type='reset' size='sm' variant='secondary' appearance='transparent'>Reset</Button>
          </div>
          <Text textStyle='caption' role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
        </FileFieldTarget>
      </FileField>
    </form>
  );
}
```
<!-- /example -->
