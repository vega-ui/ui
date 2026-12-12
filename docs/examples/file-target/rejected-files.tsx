import { FileField, FileFieldInput, FileFieldTarget, FileFieldTrigger, FileFieldValue, HelperText, Icon, Label, Text } from '@vega-ui/react';
import { FileTextIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';
import './examples.css';

export default function RejectedFiles() {
  const id = useId();
  const [rejected, setRejected] = useState<readonly File[]>([]);

  const describe = () => {
    if (rejected.length === 0) return '';
    if (rejected.length > 1) return 'Drop one PDF at a time.';

    return `${rejected[0].name} is not a PDF.`;
  };
  const error = describe();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Signed contract</Label>
      <FileField accept='.pdf' onChangeFiles={() => setRejected([])}>
        <FileFieldTarget className='fileTargetArea' onRejectFiles={setRejected}>
          <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><FileTextIcon /></Icon>
          <Text textStyle='body-sm'>Drop the PDF here, or</Text>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='contract' aria-describedby={`${id}-hint`} />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' style={{ maxWidth: '100%', textAlign: 'center', color: 'var(--label-secondary)' }} />
        </FileFieldTarget>
      </FileField>
      <HelperText id={`${id}-hint`} invalid={error !== ''} aria-live='polite'>{error || 'One PDF file.'}</HelperText>
    </div>
  );
}
