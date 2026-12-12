# FileTarget: анатомия

## Обзор

`FileTarget` — один элемент без собственного вида. Он слушает файлы, которые тащат над ним, бросают на него и вставляют внутри него, сортирует их по `accept` и `multiple` и отдаёт в `onAcceptFiles` и `onRejectFiles`. О `FileField` он ничего не знает: чтобы класть файлы в поле, используйте [FileFieldTarget](../file-field/api.md#filefieldtarget), цель самого поля. Способ выбрать файлы без перетаскивания, `FileFieldTrigger`, стоит внутри него или рядом.

## Обязательные части

### `FileTarget`

Рендерит `<div>` или, с `asChild`, своего единственного потомка. Помечает себя `data-dragging`, пока над ним тащат файлы, которые он может принять, `data-rejecting`, пока не может, и `data-disabled`, пока отключён. Перетаскивание считается над целью и всеми её потомками, поэтому переход между ними сохраняет пометки. Собственного фокуса у цели нет: вставка доходит до неё от элемента в фокусе внутри неё.

## Необязательные части

### `FileFieldTrigger`

Триггер [FileField](../file-field/) — способ выбрать файлы кликом, с клавиатуры или скринридером. Поставьте его внутрь цели или рядом, на виду у пользователя.

## Порядок композиции

1. `FileTarget`
2. Содержимое цели с `FileFieldTrigger` и его `FileFieldInput`

## Корректные паттерны композиции

Пунктирная область вокруг триггера поля; оба кладут файлы в одно состояние:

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

Ячейка изображения: [FileFieldTarget](../file-field/api.md#filefieldtarget) вокруг миниатюры и триггера поля, которое принимает одно изображение.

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

Всё окно чата через `asChild`: файлы попадают в ваше состояние через `onAcceptFiles`, а триггер отдельного поля добавляет в то же состояние.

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

## Некорректные паттерны композиции

### Цель без триггера

До цели можно добраться только перетаскиванием или вставкой. Без `FileFieldTrigger` внутри или рядом пользователи клавиатуры, скринридера или сенсорного экрана вообще не могут дать файлы.

### `FileTarget` для заполнения поля

`FileTarget` только сообщает о файлах через `onAcceptFiles`, где бы ни стоял, поэтому поле окружающего `FileField` остаётся пустым. Чтобы заполнить поле, используйте [FileFieldTarget](../file-field/api.md#filefieldtarget).

### Цель с `asChild` на элементе без ref

С `asChild` потомок получает ref и обработчики событий цели. Компонент, который не передаёт их своему элементу, броска не принимает.
