# Attachment Examples

## Basic

### Basic: files stored on a server

Each row is a link that downloads the file: `Attachment asChild` on an `<a download>`. Images show their thumbnail from `src`, other files the icon of their kind, and the size comes from `formatFileSize`.

<!-- example: attachment/stored-files.tsx -->
```tsx
import { Attachment, AttachmentImage, AttachmentThumbnail, Icon, Text } from '@vega-ui/react';
import { DownloadIcon, FileSpreadsheetIcon, FileTextIcon, ImageIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';

const thumbnail = (photo: string) => `https://images.unsplash.com/${photo}?w=88&h=88&fit=crop&auto=format`;

const files = [
  { name: 'cover-lavender.jpg', size: 2_380_000, uploaded: 'Dec 2', icon: <ImageIcon />, thumbnail: thumbnail('photo-1635776063328-153b13e3c245') },
  { name: 'cover-sage.jpg', size: 2_105_000, uploaded: 'Dec 2', icon: <ImageIcon />, thumbnail: thumbnail('photo-1649861742672-20152f77c1f5') },
  { name: 'budget-2027.xlsx', size: 48_200, uploaded: 'Nov 28', icon: <FileSpreadsheetIcon />, thumbnail: undefined },
  { name: 'inspection-report.pdf', size: 912_000, uploaded: 'Nov 21', icon: <FileTextIcon />, thumbnail: undefined },
];

export default function StoredFiles() {
  return (
    <ul aria-label='Project files' style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360, margin: 0, padding: 0, listStyle: 'none' }}>
      {files.map((file) => (
        <li key={file.name}>
          <Attachment asChild>
            <a href={file.thumbnail ?? `data:text/plain,${encodeURIComponent(file.name)}`} download={file.name}>
              <AttachmentThumbnail><AttachmentImage src={file.thumbnail} alt='' /><Icon>{file.icon}</Icon></AttachmentThumbnail>
              <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(file.size, 'en-US')} · {file.uploaded}</Text>
              </div>
              <Icon size='xs' style={{ color: 'var(--label-secondary)', marginInlineEnd: 'var(--spacing-4)' }}><DownloadIcon /></Icon>
            </a>
          </Attachment>
        </li>
      ))}
    </ul>
  );
}
```
<!-- /example -->

## Controlled/Stateful

### Controlled/Stateful: uploads in a chat message

The files upload right away. A row in progress is `aria-busy` and shows a `Progress` named after the file; a failed one is `aria-invalid`, says so and offers a retry; every row can be removed. The list is state of the example, not of the component.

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

### Controlled/Stateful: images in a message composer

Only the images, each with a remove button over its corner: the class of the example drops the padding and the fill of the row, gives the thumbnail a landscape ratio and places the button. After a removal the focus moves to the next remove button, or to the button that restores the images.

<!-- example: attachment/composer-images.tsx -->
```tsx
import { Attachment, AttachmentImage, AttachmentThumbnail, Button, Icon } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { useRef, useState } from 'react';
import './examples.css';

const preview = (photo: string) => `https://images.unsplash.com/${photo}?w=240&h=180&fit=crop&auto=format`;

const initialImages = [
  { name: 'teal-curves.jpg', src: preview('photo-1669295384050-a1d4357bd1d7') },
  { name: 'dark-waves.jpg', src: preview('photo-1655841439659-0afc60676b70') },
  { name: 'soft-shadows.jpg', src: preview('photo-1651488829517-95af02975dd5') },
];

export const layout = 'wide';

export default function ComposerImages() {
  const list = useRef<HTMLUListElement>(null);
  const [images, setImages] = useState(initialImages);
  const [restored, setRestored] = useState(false);

  const remove = (name: string, index: number) => {
    const removeButtons = list.current?.querySelectorAll('button') ?? [];
    const nextButton = removeButtons[index + 1] ?? removeButtons[index - 1];
    nextButton?.focus();
    setImages((current) => current.filter((image) => image.name !== name));
  };

  const restore = () => {
    setImages(initialImages);
    setRestored(true);
  };

  if (images.length === 0) {
    return (
      <Button autoFocus size='sm' variant='primary' appearance='ghost' onClick={restore}>Restore images</Button>
    );
  }

  return (
    <ul ref={list} aria-label='Images to send' style={{ display: 'flex', gap: 'var(--spacing-6)', margin: 0, padding: 0, listStyle: 'none' }}>
      {images.map((image, index) => (
        <Attachment key={image.name} asChild className='attachmentPreview'>
          <li>
            <AttachmentThumbnail className='attachmentPreviewImage'><AttachmentImage src={image.src} alt='' /></AttachmentThumbnail>
            <Button autoFocus={restored && index === 0} square size='sm' className='attachmentPreviewRemove' aria-label={`Remove ${image.name}`} onClick={() => remove(image.name, index)}>
              <Icon size='xs' strokeWidth={2.5}><XIcon /></Icon>
            </Button>
          </li>
        </Attachment>
      ))}
    </ul>
  );
}
```
<!-- /example -->

## Form/Integration

### Form/Integration: files chosen in a FileField

`onChangeFiles` gives the files of the input, and the list shows them with an image thumbnail from `file`. The input stays the source of truth: the files are submitted with the form, and `FileFieldClear` empties both.

<!-- example: attachment/chosen-files.tsx -->
```tsx
import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  Icon,
  Text,
} from '@vega-ui/react';
import { FileTextIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { useState } from 'react';

export default function ChosenFiles() {
  const [files, setFiles] = useState<readonly File[]>([]);

  return (
    <FileField accept='image/*,.pdf' multiple onChangeFiles={setFiles} style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
        <FileFieldTrigger size='sm' variant='primary' appearance='ghost'>
          <FileFieldInput name='documents' />
          Add documents
        </FileFieldTrigger>
        <FileFieldClear size='sm' variant='secondary' appearance='transparent'>Clear</FileFieldClear>
      </div>
      {files.length === 0 && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Images or PDF, several at once</Text>}
      {files.length > 0 && (
        <ul aria-label='Chosen documents' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {files.map((file, index) => (
            <Attachment key={`${file.name}-${index}`} asChild>
              <li>
                <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', minWidth: 0 }}>
                  <Text textStyle='body-sm' title={file.name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                  <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(file.size, 'en-US')}</Text>
                </div>
              </li>
            </Attachment>
          ))}
        </ul>
      )}
    </FileField>
  );
}
```
<!-- /example -->
