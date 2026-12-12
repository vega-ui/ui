# Attachment Anatomy

## Overview

`Attachment` is a [compound component](../../glossary.md#compound-component) of three parts: the row, its square thumbnail and the image in the thumbnail. Everything else in the row, the name, the size, the progress, the error and the buttons, is your own content, because every product shows a file a little differently.

## Required Parts

### `Attachment`

Required. One `div`, or its only child with `asChild`. Lays out its children in a row with a gap and turns its outline to the error color with `aria-invalid`.

## Optional Parts

### `AttachmentThumbnail`

Optional. One `span` with a fixed square size. It shows its children, such as an icon of the kind of the file, and an `AttachmentImage` inside it covers them once the image loads.

### `AttachmentImage`

Optional. One `img` inside `AttachmentThumbnail` with the image of `file` or `src`. It stays hidden until the image loads and after it fails, so the icon shows for a file that is not an image, a slow image and a broken one.

## Composition Order

1. `Attachment`
2. `AttachmentThumbnail` with an `AttachmentImage` and your icon
3. A container with `min-width: 0` holding the name and the details
4. The actions

## Valid Composition Patterns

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

## Invalid Composition Patterns

### An image without the icon under it

`AttachmentImage` stays hidden while its image loads and when it fails. A thumbnail with only an `AttachmentImage` is an empty square for a slow or broken image; keep an icon next to it.

### A name without a shrinking container

Without `min-width: 0` on the container of the name, a long name pushes the actions out of the row instead of ending with an ellipsis.

### A button inside a download link

With `Attachment asChild` on an `<a>`, the whole row is the link. A remove or retry button inside it nests interactive elements; keep such actions in a row that is not a link.
