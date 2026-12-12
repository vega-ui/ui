# Attachment: анатомия

## Обзор

`Attachment` — [составной компонент](../../glossary.md#составной-компонент-compound-component) из трёх частей: строки, её квадратной миниатюры и изображения в миниатюре. Всё остальное в строке — имя, размер, прогресс, ошибка и кнопки — ваше содержимое, потому что каждый продукт показывает файл немного по-своему.

## Обязательные части

### `Attachment`

Обязательная. Один `div` или его единственный ребёнок с `asChild`. Раскладывает детей в строку с отступом и с `aria-invalid` окрашивает обводку в цвет ошибки.

## Необязательные части

### `AttachmentThumbnail`

Необязательная. Один `span` фиксированного квадратного размера. Показывает своих детей, например иконку типа файла, а `AttachmentImage` внутри закрывает их, когда изображение загрузилось.

### `AttachmentImage`

Необязательная. Один `img` внутри `AttachmentThumbnail` с изображением из `file` или `src`. Скрыт, пока изображение грузится и если оно не загрузилось, так что иконка видна для файла-не-изображения, медленного и битого изображения.

## Порядок композиции

1. `Attachment`
2. `AttachmentThumbnail` с `AttachmentImage` и вашей иконкой
3. Контейнер с `min-width: 0` с именем и деталями
4. Действия

## Корректные паттерны композиции

<!-- example: attachment/chat-uploads.tsx -->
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
  Progress,
  ProgressTrack,
  Text,
} from '@vega-ui/react';
import { FileTextIcon, PaperclipIcon, RotateCwIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CSSProperties, useEffect, useRef, useState } from 'react';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface Upload {
  id: string
  name: string
  size: number
  file?: File
  src?: string
  progress: number
  failed: boolean
}

const moodboard = 'https://images.unsplash.com/photo-1635776062127-d379bfcba9f8?w=88&h=88&fit=crop&auto=format';

const initialUploads: readonly Upload[] = [
  { id: 'moodboard', name: 'moodboard.jpg', size: 1_830_000, src: moodboard, progress: 100, failed: false },
  { id: 'notes', name: 'meeting-notes.pdf', size: 420_000, progress: 20, failed: false },
  { id: 'recording', name: 'call-recording.m4a', size: 8_400_000, progress: 35, failed: true },
];

export default function ChatUploads() {
  const input = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<readonly Upload[]>(initialUploads);
  const uploading = uploads.some((upload) => upload.progress < 100 && !upload.failed);

  useEffect(() => {
    if (!uploading) return;

    const timer = setInterval(() => {
      setUploads((current) => current.map((upload) => {
        if (upload.failed) return upload;
        return { ...upload, progress: Math.min(upload.progress + 4, 100) };
      }));
    }, 300);

    return () => clearInterval(timer);
  }, [uploading]);

  const add = (files: readonly File[]) => {
    if (files.length === 0) return;

    const added = files.map((file) => ({ id: crypto.randomUUID(), name: file.name, size: file.size, file, progress: 0, failed: false }));
    setUploads((current) => [...current, ...added]);
    if (input.current) {
      input.current.value = '';
      input.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const retry = (id: string) => {
    setUploads((current) => current.map((upload) => (upload.id === id ? { ...upload, progress: 0, failed: false } : upload)));
  };

  const remove = (id: string) => {
    setUploads((current) => current.filter((upload) => upload.id !== id));
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 360 }}>
      <ul aria-label='Attachments' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
        {uploads.map((upload) => {
          const busy = upload.progress < 100 && !upload.failed;

          return (
            <Attachment key={upload.id} asChild aria-busy={busy} aria-invalid={upload.failed}>
              <li>
                <AttachmentThumbnail><AttachmentImage file={upload.file} src={upload.src} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                  <Text textStyle='body-sm' title={upload.name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{upload.name}</Text>
                  {busy && <Progress size='sm' value={upload.progress} aria-label={`Uploading ${upload.name}`}><ProgressTrack /></Progress>}
                  {upload.failed && <Text textStyle='caption' style={{ color: 'var(--color-error)' }}>Upload failed</Text>}
                  {!busy && !upload.failed && <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(upload.size, 'en-US')}</Text>}
                </div>
                {upload.failed && (
                  <Button square size='sm' variant='secondary' appearance='ghost' style={smallButton} aria-label={`Retry ${upload.name}`} onClick={() => retry(upload.id)}>
                    <Icon size='xs' strokeWidth={2.5}><RotateCwIcon /></Icon>
                  </Button>
                )}
                <Button square size='sm' variant='secondary' appearance='ghost' style={smallButton} aria-label={`Remove ${upload.name}`} onClick={() => remove(upload.id)}>
                  <Icon size='xs' strokeWidth={2.5}><XIcon /></Icon>
                </Button>
              </li>
            </Attachment>
          );
        })}
      </ul>
      <FileField multiple onChangeFiles={add}>
        <FileFieldTrigger size='sm' variant='primary' appearance='ghost'>
          <FileFieldInput ref={input} />
          <Icon size='xs'><PaperclipIcon /></Icon>
          Attach files
        </FileFieldTrigger>
      </FileField>
    </div>
  );
}
```
<!-- /example -->

## Некорректные паттерны композиции

### Изображение без иконки под ним

`AttachmentImage` скрыт, пока изображение грузится и если оно не загрузилось. Миниатюра только с `AttachmentImage` — пустой квадрат для медленного или битого изображения; держите иконку рядом.

### Имя без сжимающегося контейнера

Без `min-width: 0` у контейнера имени длинное имя выталкивает действия из строки, вместо того чтобы закончиться многоточием.

### Кнопка внутри ссылки на скачивание

С `Attachment asChild` на `<a>` вся строка — ссылка. Кнопка удаления или повтора внутри неё вкладывает интерактивные элементы друг в друга; держите такие действия в строке, которая не ссылка.
