import { FileField, FileFieldInput, FileFieldTrigger, FileFieldValue, FileTarget, HelperText, Icon, Label, Text } from '@vega-ui/react';
import { UploadIcon } from '@vega-ui/icons';
import { useId } from 'react';
import './examples.css';

export default function Disabled() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Invoices</Label>
      <FileField disabled>
        <FileTarget className='fileTargetArea'>
          <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><UploadIcon /></Icon>
          <Text size={2}>Drop invoices here, or</Text>
          <FileFieldTrigger size='xs' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='invoices' accept='.pdf' multiple aria-describedby={`${id}-hint`} />
            Browse
          </FileFieldTrigger>
          <FileFieldValue placeholder='No files chosen' style={{ maxWidth: '100%', textAlign: 'center' }} />
        </FileTarget>
      </FileField>
      <HelperText id={`${id}-hint`}>The report for March is closed.</HelperText>
    </div>
  );
}
