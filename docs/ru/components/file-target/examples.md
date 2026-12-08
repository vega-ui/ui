# FileTarget: примеры

## Базовый

### Базовый: фото товара в форме

Цель внутри `FileField`, вокруг его триггера. Брошенные на неё или вставленные файлы попадают в поле, поэтому форма их отправляет.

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

## Контролируемый/с состоянием

### Контролируемый/с состоянием: ячейка фото профиля

Цель вокруг миниатюры и триггера поля, которое принимает одно изображение. `onChangeFiles` поля одинаково сообщает о броске, вставке и выборе, а `AttachmentThumbnail` рисует изображение.

<!-- example: file-target/profile-photo.tsx -->
```tsx
import { AttachmentThumbnail, FileField, FileFieldInput, FileFieldTrigger, FileTarget, Icon, Text } from '@vega-ui/react';
import { UserIcon } from '@vega-ui/icons';
import { CSSProperties, useState } from 'react';
import './examples.css';

export default function ProfilePhoto() {
  const [photo, setPhoto] = useState<File | undefined>();

  return (
    <FileField onChangeFiles={(files) => setPhoto(files[0])}>
      <FileTarget className='fileTargetWell' style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
        <AttachmentThumbnail file={photo} style={{ '--attachment-thumbnail-size': 'var(--spacing-32)', borderRadius: '50%' } as CSSProperties}>
          <Icon size='lg'><UserIcon /></Icon>
        </AttachmentThumbnail>
        <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-3)', minWidth: 0, flex: 1 }}>
          <Text size={2} fontWeight={500}>Profile photo</Text>
          <FileFieldTrigger size='xs' variant='secondary' appearance='ghost'>
            <FileFieldInput name='photo' accept='image/*' />
            {photo ? 'Change photo' : 'Upload photo'}
          </FileFieldTrigger>
          <Text size={1} style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--label-secondary)' }}>
            {photo ? photo.name : 'Drop an image here or paste it'}
          </Text>
        </div>
      </FileTarget>
    </FileField>
  );
}
```
<!-- /example -->

## Форма/интеграция

### Форма/интеграция: скриншоты, вставленные в обращение в поддержку

Целью служит вся форма. Скриншот, вставленный в сообщение или брошенный в любое место формы, попадает в поле, и форма отправляет его вместе с сообщением.

<!-- example: file-target/support-request.tsx -->
```tsx
import { Button, FileField, FileFieldClear, FileFieldInput, FileFieldTrigger, FileFieldValue, FileTarget, HelperText, Icon, Label, Text, TextArea, TextField } from '@vega-ui/react';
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
      <FileField>
        <FileTarget style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
            <Label htmlFor={`${id}-message`}>What went wrong?</Label>
            <TextArea id={`${id}-message`} name='message' rows={4} fullWidth required aria-describedby={`${id}-hint`} />
            <HelperText id={`${id}-hint`}>Paste a screenshot right into the message, or drop it on the form.</HelperText>
          </div>
          <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
            <Label htmlFor={`${id}-screenshots`}>Screenshots</Label>
            <TextField size='sm'>
              <FileFieldTrigger variant='secondary' appearance='ghost'>
                <FileFieldInput id={`${id}-screenshots`} name='screenshots' accept='image/*' multiple />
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
          <Text size={1} role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
        </FileTarget>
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
import { Attachment, AttachmentThumbnail, Button, FileField, FileFieldInput, FileFieldTrigger, FileTarget, Icon, Text, TextField, TextFieldInput } from '@vega-ui/react';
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
    if (input.current) input.current.value = '';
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
        <Text size={2} style={{ justifySelf: 'start', maxWidth: '80%', padding: 'var(--spacing-4) var(--spacing-6)', borderRadius: 'var(--radius-5)', backgroundColor: 'var(--fills-secondary)' }}>
          Could you send me the floor plan and a few photos of the room?
        </Text>
        <form onSubmit={send} style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          {drafts.length > 0 && (
            <ul aria-label='Attachments' style={{ display: 'grid', gap: 'var(--spacing-2)', margin: 0, padding: 0, listStyle: 'none' }}>
              {drafts.map(({ id, file }) => (
                <Attachment key={id} asChild>
                  <li>
                    <AttachmentThumbnail file={file}><Icon><FileIcon /></Icon></AttachmentThumbnail>
                    <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                      <Text size={2} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                      <Text size={1} style={{ color: 'var(--label-secondary)' }}>{formatFileSize(file.size, 'en-US')}</Text>
                    </div>
                    <Button type='button' square size='xs' variant='secondary' appearance='ghost' style={smallButton} aria-label={`Remove ${file.name}`} onClick={() => remove(id)}>
                      <Icon size='xs' strokeWidth={2.5}><XIcon /></Icon>
                    </Button>
                  </li>
                </Attachment>
              ))}
            </ul>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
            <FileField onChangeFiles={attach}>
              <FileFieldTrigger square size='sm' variant='secondary' appearance='transparent'>
                <FileFieldInput ref={input} multiple aria-label='Attach files' />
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
          <Text size={1} role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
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

`accept='.pdf'` называет расширение, поэтому цель не может оценить файлы, пока их тащат, и сортирует их при броске. Отклонённый файл назван в `HelperText`, который объявляется; несколько файлов сразу отклоняются целиком, потому что поле принимает один.

<!-- example: file-target/rejected-files.tsx -->
```tsx
import { FileField, FileFieldInput, FileFieldTrigger, FileFieldValue, FileTarget, HelperText, Icon, Label, Text } from '@vega-ui/react';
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
      <FileField onChangeFiles={() => setRejected([])}>
        <FileTarget className='fileTargetArea' onRejectFiles={setRejected}>
          <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><FileTextIcon /></Icon>
          <Text size={2}>Drop the PDF here, or</Text>
          <FileFieldTrigger size='xs' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='contract' accept='.pdf' aria-describedby={`${id}-hint`} />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' style={{ maxWidth: '100%', textAlign: 'center', color: 'var(--label-secondary)' }} />
        </FileTarget>
      </FileField>
      <HelperText id={`${id}-hint`} invalid={error !== ''} aria-live='polite'>{error || 'One PDF file.'}</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Отключённый

### Отключённый: закрытый отчёт

`disabled` на `FileField` доходит до цели: перетаскивание проходит мимо без пометки, а вставка внутри неё вставляет как обычно.

<!-- example: file-target/disabled.tsx -->
```tsx
import { FileField, FileFieldInput, FileFieldTrigger, FileFieldValue, FileTarget, HelperText, Icon, Label, Text } from '@vega-ui/react';
import { UploadIcon } from '@vega-ui/icons';
import { useId } from 'react';
import './examples.css';

export default function Disabled() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Invoices</Label>
      <FileField disabled>
        <FileTarget className='fileTargetArea'>
          <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><UploadIcon /></Icon>
          <Text size={2}>Drop invoices here, or</Text>
          <FileFieldTrigger size='xs' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='invoices' accept='.pdf' multiple aria-describedby={`${id}-hint`} />
            Browse
          </FileFieldTrigger>
          <FileFieldValue placeholder='No files chosen' style={{ maxWidth: '100%', textAlign: 'center' }} />
        </FileTarget>
      </FileField>
      <HelperText id={`${id}-hint`}>The report for March is closed.</HelperText>
    </div>
  );
}
```
<!-- /example -->
