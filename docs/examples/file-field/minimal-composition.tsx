import { FileField, FileFieldClear, FileFieldInput, FileFieldTrigger, FileFieldValue, Icon, Label, TextField } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { useId } from 'react';

export default function MinimalComposition() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Contract</Label>
      <FileField accept='.pdf'>
        <TextField>
          <FileFieldTrigger variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='contract' />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' />
          <FileFieldClear square aria-label='Clear contract'>
            <Icon size='xs'><XIcon /></Icon>
          </FileFieldClear>
        </TextField>
      </FileField>
    </div>
  );
}
