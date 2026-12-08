# FileTarget: анатомия

## Обзор

`FileTarget` — один элемент без собственного вида. Он слушает файлы, которые тащат над ним, бросают на него и вставляют внутри него, сортирует их по `accept` и `multiple` и отдаёт в `onAcceptFiles` и `onRejectFiles`. Внутри `FileField` он ещё и кладёт принятые файлы в поле. Способ выбрать файлы без перетаскивания, `FileFieldTrigger`, стоит внутри него или рядом.

## Обязательные части

### `FileTarget`

Рендерит `<div>` или, с `asChild`, своего единственного потомка. Помечает себя `data-dragging`, пока над ним тащат файлы, которые он может принять, `data-rejecting`, пока не может, и `data-disabled`, пока отключён. Перетаскивание считается над целью и всеми её потомками, поэтому переход между ними сохраняет пометки. Собственного фокуса у цели нет: вставка доходит до неё от элемента в фокусе внутри неё.

## Необязательные части

### `FileField`

Когда цель стоит внутри [FileField](../file-field/), она читает `accept` и `multiple` у `FileFieldInput`, если у неё нет своих, следует `disabled` поля и записывает принятые файлы в поле с событиями `input` и `change`.

### `FileFieldTrigger`

Триггер [FileField](../file-field/) — способ выбрать файлы кликом, с клавиатуры или скринридером. Поставьте его внутрь цели или рядом, на виду у пользователя.

## Порядок композиции

1. `FileField`, когда файлы попадают в его поле
2. `FileTarget`
3. Содержимое цели с `FileFieldTrigger` и его `FileFieldInput`

## Корректные паттерны композиции

Пунктирная область в форме вокруг триггера поля:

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

Ячейка изображения: цель вокруг миниатюры и триггера поля, которое принимает одно изображение.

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

Всё окно чата через `asChild`, вне `FileField`: файлы попадают в ваше состояние через `onAcceptFiles`, а триггер отдельного поля добавляет в то же состояние.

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

## Некорректные паттерны композиции

### Цель без триггера

До цели можно добраться только перетаскиванием или вставкой. Без `FileFieldTrigger` внутри или рядом пользователи клавиатуры, скринридера или сенсорного экрана вообще не могут дать файлы.

### Цель для поля, но вне его FileField

Цель записывает файлы в поле окружающего `FileField`. Если поставить её рядом с полем, она только сообщает о файлах через `onAcceptFiles`, а поле остаётся пустым.

### Цель с `asChild` на элементе без ref

С `asChild` потомок получает ref и обработчики событий цели. Компонент, который не передаёт их своему элементу, броска не принимает.
