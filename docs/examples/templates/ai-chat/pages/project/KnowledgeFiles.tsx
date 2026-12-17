import { useId, useRef } from 'react';
import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  Button,
  FileField,
  FileFieldInput,
  FileFieldTrigger,
  FileTarget,
  Heading,
  Icon,
  Progress,
  ProgressTrack,
  Text,
} from '@vega-ui/react';
import { FileIcon, FileSpreadsheetIcon, FileTextIcon, ImageIcon, RotateCwIcon, UploadIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { formatCount, type KnowledgeFile } from '../../data';
import { fileHue } from '../../hues';
import { Hint } from '../../parts/Controls';

const fileIcon = (file: KnowledgeFile) => {
  if (file.type.startsWith('image/')) return <ImageIcon />;
  if (file.name.endsWith('.csv')) return <FileSpreadsheetIcon />;
  if (file.type === 'application/pdf' || file.type.startsWith('text/') || file.name.endsWith('.md')) return <FileTextIcon />;

  return <FileIcon />;
};

function KnowledgeRow({ file, onRetry, onRemove }: { file: KnowledgeFile, onRetry: () => void, onRemove: () => void }) {
  const busy = file.status === 'uploading';
  const failed = file.status === 'failed';
  const retryable = failed && file.error?.startsWith('Upload failed') === true;

  return (
    <Attachment asChild aria-busy={busy || undefined} aria-invalid={failed || undefined} className='aiChatKnowledge'>
      <li>
        <AttachmentThumbnail className='aiChatFileThumb' data-hue={fileHue(file.name, file.type)}>
          {file.file && file.type.startsWith('image/') && <AttachmentImage file={file.file} alt='' />}
          <Icon size='sm'>{fileIcon(file)}</Icon>
        </AttachmentThumbnail>
        <span className='aiChatFileText'>
          <Text textStyle='label-sm' className='aiChatTruncate' title={file.name} dir='auto'>{file.name}</Text>
          {busy && <Progress size='sm' value={file.progress} aria-label={`Uploading ${file.name}`} className='aiChatKnowledgeProgress'><ProgressTrack /></Progress>}
          {failed && <Text textStyle='caption' className='aiChatStepError aiChatBreak'>{file.error}</Text>}
          {file.status === 'ready' && <Text textStyle='caption' className='aiChatMuted aiChatNumber'>{formatFileSize(file.size, 'en-US')}</Text>}
        </span>
        {retryable && (
          <Hint label='Retry upload'>
            <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Retry uploading ${file.name}`} onClick={onRetry}>
              <Icon size='sm'><RotateCwIcon /></Icon>
            </Button>
          </Hint>
        )}
        <Hint label={busy ? 'Cancel upload' : 'Remove'}>
          <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`${busy ? 'Cancel uploading' : 'Remove'} ${file.name}`} onClick={onRemove}>
            <Icon size='sm'><XIcon /></Icon>
          </Button>
        </Hint>
      </li>
    </Attachment>
  );
}

interface KnowledgeFilesProps {
  files: KnowledgeFile[]
  onAdd: (files: readonly File[]) => void
  onRetry: (id: string) => void
  onRemove: (id: string) => void
}

export function KnowledgeFiles({ files, onAdd, onRetry, onRemove }: KnowledgeFilesProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);

  const add = (added: readonly File[]) => {
    onAdd(added);
    const element = input.current;
    if (!element || element.files?.length === 0) return;

    element.value = '';
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };

  return (
    <section className='aiChatProjectCard' aria-labelledby={`${id}-title`}>
      <div className='aiChatProjectCardHeader'>
        <div className='aiChatSettingRow'>
          <Heading id={`${id}-title`} as='h2' textStyle='label'>Knowledge</Heading>
          {files.length > 0 && <Text textStyle='caption' className='aiChatMuted aiChatNumber'>{`${formatCount.format(files.length)} ${files.length === 1 ? 'file' : 'files'}`}</Text>}
        </div>
        <Text textStyle='caption' className='aiChatMuted'>Vega reads these files in every chat of the project.</Text>
      </div>
      <FileTarget multiple onAcceptFiles={add} className='aiChatDropZone'>
        <Icon size='md' className='aiChatMuted'><UploadIcon /></Icon>
        <Text textStyle='body-sm'>{files.length === 0 ? 'No files yet. Drop or paste them here, or' : 'Drop or paste files here, or'}</Text>
        <FileField multiple onChangeFiles={add}>
          <FileFieldTrigger size='sm' variant='primary' appearance='ghost'>
            <FileFieldInput ref={input} id={`${id}-input`} />
            Choose files
          </FileFieldTrigger>
        </FileField>
        <Text textStyle='caption' className='aiChatMuted'>PDF, Markdown, text or CSV, up to 20 MB each</Text>
      </FileTarget>
      {files.length > 0 && (
        <ul className='aiChatKnowledgeList' aria-label='Knowledge files'>
          {files.map((file) => <KnowledgeRow key={file.id} file={file} onRetry={() => onRetry(file.id)} onRemove={() => onRemove(file.id)} />)}
        </ul>
      )}
    </section>
  );
}
