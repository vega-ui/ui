# FileField: анатомия

## Обзор

`FileField` — это нативное файловое поле внутри `<label>`, который выглядит как кнопка, и необязательные части вокруг: имена файлов и кнопка очистки. Файлы хранит поле; корень читает их при каждом `change`, очистке и сбросе формы и сообщает о них через `onChangeFiles`. `FileFieldTarget` внутри поля добавляет бросок и вставку: он записывает принятые файлы в поле.

## Обязательные части

### `FileField`

Рендерит `<div>` вокруг частей. Своего значения не хранит: читает файлы своего `FileFieldInput` и сообщает о них через `onChangeFiles`. `accept`, `multiple` и `disabled` на нём доходят до поля и до каждой части, поэтому `FileFieldTarget` с первого рендера сортирует файлы так же, как окно выбора.

### `FileFieldTrigger`

Рендерит `<label>` с классами [Button](../button/), поэтому принимает `size`, `variant`, `appearance` и `square`. Клик по label открывает окно выбора поля внутри него, так что триггеру не нужен скрипт. Он рисует кольцо фокуса поля через `:has(:focus-visible)` и вид отключённого состояния через `:has(input:disabled)`. Его текст называет поле. Внутри `TextField` его размер следует полю, поэтому он прилегает к краю поля.

### `FileFieldInput`

Рендерит нативный `<input type="file">`, визуально скрытый, но доступный для фокуса. Ставьте его внутрь `FileFieldTrigger`. Принимает `capture`, `required`, `name` и `form`, как нативное поле, и берёт `accept`, `multiple` и `disabled` у `FileField`, хранит выбранные файлы и отправляет их с формой.

## Необязательные части

### `FileFieldValue`

Рендерит `<span>` с именами файлов через запятую, как их показывает нативное файловое поле рядом со своей кнопкой, или свой `placeholder`, пока файлов нет, с отметкой `data-placeholder`. Длинный текст обрезается многоточием. Берёт отступы и размер текста по размеру окружающего `TextField`, вне его — `md`.

### `FileFieldClear`

Рендерит [Button](../button/), которая очищает поле, как присваивание пустой строки значению нативного файлового поля, и переводит фокус на поле. Она `hidden`, пока в поле нет файлов. Внутри `TextField` это прозрачная кнопка размера поля. Передавайте её глиф детьми, а имя — через `aria-label`.

### `FileFieldTarget`

[FileTarget](../file-target/), который записывает брошенные на него или вставленные файлы в поле с событиями `input` и `change`. Берёт `accept`, `multiple` и `disabled` у `FileField`. Триггер ставьте внутрь него или рядом.

## Порядок композиции

1. `FileField`
2. `TextField` или `FileFieldTarget`, если используете
3. `FileFieldTrigger`
4. `FileFieldInput`
5. `FileFieldValue`
6. `FileFieldClear`

## Корректные паттерны композиции

Вид поля ввода, внутри `TextField`:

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

`FileFieldTarget`, который принимает брошенные и вставленные фото, с триггером внутри и фото в виде строк [Attachment](../attachment/):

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

Один триггер и ваш список вложений из `onChangeFiles`:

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

## Некорректные паттерны композиции

### Поле вне триггера

Триггер — это `<label>`: он открывает окно выбора поля внутри себя. Если поле в другом месте, клик по триггеру ничего не делает, а поле остаётся голым нативным контролом.

### `FileFieldTarget` без триггера

`FileFieldTarget` сам не получает фокус и не открывает окно выбора. Без триггера до поля доберутся только те, кто может перетащить или вставить файлы.

### Кнопка внутри триггера

Триггер уже является контролом: `<button>` внутри `<label>` забирает клик себе и добавляет вторую остановку Tab. Ставьте `FileFieldClear` рядом с триггером, а не внутрь.

### Два поля в одном FileField

`FileField` читает одно поле. Для двух наборов файлов, например паспорта и подтверждения адреса, используйте два поля.
