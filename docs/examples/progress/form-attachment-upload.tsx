import {
  Attachment,
  AttachmentThumbnail,
  Button,
  FileField,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  HelperText,
  Icon,
  Label,
  Progress,
  ProgressTrack,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { FilePlayIcon } from '@vega-ui/icons';
import { FormEvent, useEffect, useId, useState } from 'react';

export default function FormAttachmentUpload() {
  const titleId = useId();
  const fileId = useId();
  const progressLabelId = useId();
  const [fileName, setFileName] = useState('');
  const [percent, setPercent] = useState(0);

  const uploading = fileName !== '' && percent < 100;
  const done = fileName !== '' && percent === 100;

  useEffect(() => {
    if (!uploading) return;

    const timer = setInterval(() => {
      setPercent((current) => Math.min(current + 5, 100));
    }, 120);

    return () => clearInterval(timer);
  }, [uploading]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get('attachment');
    if (!(file instanceof File)) return;

    setPercent(0);
    setFileName(`${data.get('title')} — ${file.name}`);
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
      <fieldset disabled={uploading} style={{ display: 'grid', gap: 'var(--spacing-8)', minWidth: 0, margin: 0, padding: 0, border: 'none' }}>
        <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
          <Label htmlFor={titleId}>Ticket title</Label>
          <TextField>
            <TextFieldInput id={titleId} name='title' required defaultValue='Checkout fails on Safari' />
          </TextField>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
          <Label htmlFor={fileId}>Screen recording</Label>
          <FileField accept='video/*,image/*' disabled={uploading}>
            <TextField>
              <FileFieldTrigger>
                <FileFieldInput id={fileId} name='attachment' required />
                Choose file
              </FileFieldTrigger>
              <FileFieldValue placeholder='No file chosen' />
            </TextField>
          </FileField>
        </div>
        <Button type='submit' size='sm' style={{ justifySelf: 'start', marginBlockStart: 'var(--spacing-4)' }}>
          {uploading ? 'Uploading…' : 'Attach and send'}
        </Button>
      </fieldset>
      {fileName && (
        <div style={{ display: 'grid', gap: 'var(--spacing-3)', marginBlockStart: 'var(--spacing-12)' }}>
          <Attachment aria-busy={uploading}>
            <AttachmentThumbnail><Icon><FilePlayIcon /></Icon></AttachmentThumbnail>
            <div style={{ display: 'grid', gap: 'var(--spacing-2)', flex: 1, minWidth: 0 }}>
              <Text id={progressLabelId} textStyle='body-sm' title={fileName} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileName}</Text>
              <Progress value={percent} aria-valuetext={`${percent}%`} aria-labelledby={progressLabelId} size='sm'>
                <ProgressTrack />
              </Progress>
            </div>
          </Attachment>
          <HelperText role='status'>{done ? 'Attachment sent.' : ''}</HelperText>
        </div>
      )}
    </form>
  );
}
