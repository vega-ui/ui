import { FileField, FileFieldInput, FileFieldTrigger, FileFieldValue, HelperText, Label, TextField } from '@vega-ui/react';
import { useId } from 'react';

export default function ArchivedRequest() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Contract</Label>
      <FileField disabled>
        <TextField>
          <FileFieldTrigger variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='contract' accept='.pdf' aria-describedby={`${id}-hint`} />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' />
        </TextField>
      </FileField>
      <HelperText id={`${id}-hint`}>The request is archived, so its files can no longer change.</HelperText>
    </div>
  );
}
