import { FileField, FileFieldInput, FileFieldTarget, FileFieldTrigger, FileFieldValue, HelperText, Icon, Label, Text } from '@vega-ui/react';
import { UploadIcon } from '@vega-ui/icons';
import { useId } from 'react';
import './examples.css';

export default function Disabled() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Invoices</Label>
      <FileField accept='.pdf' multiple disabled>
        <FileFieldTarget className='fileTargetArea'>
          <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><UploadIcon /></Icon>
          <Text textStyle='body-sm'>Drop invoices here, or</Text>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='invoices' aria-describedby={`${id}-hint`} />
            Browse
          </FileFieldTrigger>
          <FileFieldValue placeholder='No files chosen' style={{ maxWidth: '100%', textAlign: 'center' }} />
        </FileFieldTarget>
      </FileField>
      <HelperText id={`${id}-hint`}>The report for March is closed.</HelperText>
    </div>
  );
}
