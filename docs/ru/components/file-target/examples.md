# FileTarget: примеры

## Базовый

### Базовый: фото товара в форме

Пунктирная область вокруг триггера поля. Брошенные или вставленные на неё файлы и файлы из окна выбора попадают в одно состояние через `onAcceptFiles` и `onChangeFiles`.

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

## Контролируемый/с состоянием

### Контролируемый/с состоянием: ячейка фото профиля

[FileFieldTarget](../file-field/api.md#filefieldtarget) вокруг миниатюры и триггера поля, которое принимает одно изображение. `onChangeFiles` поля одинаково сообщает о броске, вставке и выборе, а `AttachmentThumbnail` рисует изображение.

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

## Форма/интеграция

### Форма/интеграция: скриншоты, вставленные в обращение в поддержку

Вся форма — [FileFieldTarget](../file-field/api.md#filefieldtarget). Скриншот, вставленный в сообщение или брошенный в любое место формы, попадает в поле, и форма отправляет его вместе с сообщением.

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

## Раскладка/оверлей

### Раскладка/оверлей: вложения, брошенные на окно чата

Окно чата становится целью через `asChild`, поэтому файлы можно бросить в любое место окна или вставить в сообщение. Файлы попадают в ваше состояние через `onAcceptFiles`, скрепка отдельного `FileField` добавляет в то же состояние, а каждый файл показан как `Attachment`. Пока над окном тащат файлы, его закрывает подсказка.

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

## Ошибка

### Ошибка: файл не в PDF

[FileFieldTarget](../file-field/api.md#filefieldtarget) с `accept='.pdf'` на поле. `accept` называет расширение, поэтому цель не может оценить файлы, пока их тащат, и сортирует их при броске. Отклонённый файл назван в `HelperText`, который объявляется; несколько файлов сразу отклоняются целиком, потому что поле принимает один.

<!-- example: file-target/rejected-files.tsx -->
```tsx
import { FileField, FileFieldInput, FileFieldTarget, FileFieldTrigger, FileFieldValue, HelperText, Icon, Label, Text } from '@vega-ui/react';
import { FileTextIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';
import './examples.css';

export default function RejectedFiles() {
  const id = useId();
  const [rejected, setRejected] = useState<readonly File[]>([]);

  const describe = () => {
    if (rejected.length === 0) return '';
    if (rejected.length > 1) return 'Drop one PDF at a time.';

    return `${rejected[0].name} is not a PDF.`;
  };
  const error = describe();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Signed contract</Label>
      <FileField accept='.pdf' onChangeFiles={() => setRejected([])}>
        <FileFieldTarget className='fileTargetArea' onRejectFiles={setRejected}>
          <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><FileTextIcon /></Icon>
          <Text textStyle='body-sm'>Drop the PDF here, or</Text>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='contract' aria-describedby={`${id}-hint`} />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' style={{ maxWidth: '100%', textAlign: 'center', color: 'var(--label-secondary)' }} />
        </FileFieldTarget>
      </FileField>
      <HelperText id={`${id}-hint`} invalid={error !== ''} aria-live='polite'>{error || 'One PDF file.'}</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Отключённый

### Отключённый: закрытый отчёт

`disabled` на `FileField` доходит до его [FileFieldTarget](../file-field/api.md#filefieldtarget): перетаскивание проходит мимо без пометки, а вставка внутри неё вставляет как обычно.

<!-- example: file-target/disabled.tsx -->
```tsx
import { FileField, FileFieldInput, FileFieldTarget, FileFieldTrigger, FileFieldValue, HelperText, Icon, Label, Text } from '@vega-ui/react';
import { UploadIcon } from '@vega-ui/icons';
import { useId } from 'react';
import './examples.css';

export default function Disabled() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Invoices</Label>
      <FileField accept='.pdf' multiple disabled>
        <FileFieldTarget className='fileTargetArea'>
          <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><UploadIcon /></Icon>
          <Text textStyle='body-sm'>Drop invoices here, or</Text>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='invoices' aria-describedby={`${id}-hint`} />
            Browse
          </FileFieldTrigger>
          <FileFieldValue placeholder='No files chosen' style={{ maxWidth: '100%', textAlign: 'center' }} />
        </FileFieldTarget>
      </FileField>
      <HelperText id={`${id}-hint`}>The report for March is closed.</HelperText>
    </div>
  );
}
```
<!-- /example -->
