# Attachment Patterns

## Upload Right Away

When to use:

- Messages, comments and forms where the files upload while the user writes.

Composition notes:

- Keep the list in your state with an id, the `File`, the progress and the error of each upload.
- Mark a row `aria-busy` while it uploads and `aria-invalid` when it fails; offer retry and removal.
- Empty the `FileField` input after taking its files, so the same file can be chosen again.

Trade-offs:

- Removal and retry work per file, and the files are ready when the user sends.
- The files are not submitted with the form; send their server ids instead.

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

## Show What The Input Holds

When to use:

- A plain form that submits the files with the other fields.

Composition notes:

- Render the files from `onChangeFiles`; it also reports none when the form resets.
- Offer `FileFieldClear` instead of per-file removal: a native input cannot drop one file.

Trade-offs:

- No upload code: the form submits the files.
- The user replaces or clears the whole choice, not one file.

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

## Download Stored Files

When to use:

- Files already on the server, such as the attachments of a task or an email.

Composition notes:

- Make each row a link with `Attachment asChild` on `<a href download>`.
- Pass a thumbnail URL from the server as `src`; other files show the icon of their kind.

Trade-offs:

- The whole row is a target and one Tab stop.
- No room for other actions inside the link; put them next to the row if needed.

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
