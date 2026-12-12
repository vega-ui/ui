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
