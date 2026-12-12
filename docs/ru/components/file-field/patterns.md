# FileField: паттерны

## Файл в форме

Когда использовать:

- Форма просит один документ рядом с другими полями, например резюме, договор или сертификат.

Заметки о композиции:

- Поставьте `FileFieldTrigger`, `FileFieldValue` и `FileFieldClear` внутрь `TextField`, чтобы поле выровнялось с текстовыми полями вокруг и показывало их ошибку и отключённый вид.
- Поставьте `accept` на `FileField`, `name` и `required` — на `FileFieldInput` и дайте форме отправить файл.
- Называйте кнопку очистки по полю, например «Очистить резюме».

Компромиссы:

- Значение показывает имена, а не размеры и не миниатюры; для них стройте свой список из `onChangeFiles`.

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

## Файлы, брошенные на область

Когда использовать:

- У пользователя файлы, скорее всего, открыты в другом окне, например фото товара или пачка сканов, и большая цель экономит поход в окно выбора.

Заметки о композиции:

- Поставьте `FileFieldTarget` внутрь `FileField`, а триггер — внутрь него, с короткой строкой о том, что бросать или вставлять. Принятые файлы попадают в поле.
- Держите `accept` и `multiple` на поле: `FileFieldTarget` следует им.
- `FileFieldTarget` ничего не рисует: задайте ему свой вид через `data-dragging` и `data-rejecting`, см. [Стилизацию](./styling.md).
- Показывайте файлы из его `onRejectFiles` текстом рядом и очищайте сообщение при следующем изменении.
- Показывайте выбранные файлы строками [Attachment](../attachment/) с миниатюрой каждого изображения.

Компромиссы:

- Перетаскивание доступно только пользователям указателя, а вид при перетаскивании — только визуальный: для всех остальных путь — триггер внутри `FileFieldTarget`. Вставка работает, пока фокус внутри `FileFieldTarget`, например на триггере.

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

## Вложения, которые загружаются сразу

Когда использовать:

- Файлы загружаются сразу после выбора, с прогрессом, ошибкой и кнопкой удаления у каждого, например вложения сообщения или заявки.

Заметки о композиции:

- Не ставьте полю `name`: эти файлы отправляет не форма, а ваш код.
- В `onChangeFiles` добавляйте файлы в своё состояние и очищайте поле через его `ref`: `input.value = ''`, — тогда следующий выбор добавится к списку, а тот же файл можно будет выбрать снова. Затем отправьте полю событие `change`: установка значения его не вызывает, а из него поле узнаёт, что оно пусто, так что `FileFieldValue` и `FileFieldClear` это покажут, а сброс формы ничего не сообщит. `onChangeFiles` при этом получит пустой список; пропускайте его.
- Рендерите список из своего состояния, по [Attachment](../attachment/) на файл; каждая кнопка удаления убирает файл из состояния и отменяет его загрузку и называется по файлу, например «Удалить report.pdf».
- Сделайте форму сообщения [FileTarget](../file-target/) с `onAcceptFiles`, если файлы можно бросать или вставлять и на неё, и добавляйте их там в своё состояние.

Компромиссы:

- Поле больше не хранит файлы, поэтому `required` и сброс формы их не видят: проверяйте список в обработчике отправки и очищайте его сами.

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

## Изображение с превью

Когда использовать:

- Профиль, товар или публикация просит одно изображение и сразу его показывает.

Заметки о композиции:

- Используйте один файл, `accept='image/*'`, и храните файл из `onChangeFiles` в состоянии.
- Создавайте object URL для превью в эффекте и отзывайте его в очистке эффекта.
- Меняйте текст триггера после выбора, например на «Сменить фото».

Компромиссы:

- Object URL показывает файл как есть; обрезайте, уменьшайте и сжимайте его на сервере или своей библиотекой перед загрузкой.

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
