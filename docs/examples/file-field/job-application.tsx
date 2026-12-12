import {
  Button,
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  HelperText,
  Icon,
  Label,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { FormEvent, useId, useState } from 'react';

export default function JobApplication() {
  const id = useId();
  const [status, setStatus] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const resume = data.get('resume') as File;
    setStatus(`Sending the application of ${data.get('name')} with ${resume.name}…`);
  };

  return (
    <form onSubmit={onSubmit} onReset={() => setStatus('')} style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={`${id}-name`}>Full name</Label>
        <TextField>
          <TextFieldInput id={`${id}-name`} name='name' autoComplete='name' required />
        </TextField>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={`${id}-resume`}>Resume</Label>
        <FileField accept='.pdf,.doc,.docx'>
          <TextField>
            <FileFieldTrigger variant='secondary' appearance='ghost'>
              <FileFieldInput id={`${id}-resume`} name='resume' required aria-describedby={`${id}-hint`} />
              Choose file
            </FileFieldTrigger>
            <FileFieldValue placeholder='No file chosen' />
            <FileFieldClear square aria-label='Clear resume'>
              <Icon size='xs'><XIcon /></Icon>
            </FileFieldClear>
          </TextField>
        </FileField>
        <HelperText id={`${id}-hint`}>PDF or Word document.</HelperText>
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-4)', justifyContent: 'flex-end' }}>
        <Button type='reset' size='sm' variant='secondary' appearance='ghost'>Reset</Button>
        <Button type='submit' size='sm'>Apply</Button>
      </div>
      <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>{status}</Text>
    </form>
  );
}
