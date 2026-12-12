import { Button, FileField, FileFieldClear, FileFieldInput, FileFieldTarget, FileFieldTrigger, FileFieldValue, HelperText, Icon, Label, Text, TextArea, TextField } from '@vega-ui/react';
import { PaperclipIcon, XIcon } from '@vega-ui/icons';
import { FormEvent, useId, useState } from 'react';

export default function SupportRequest() {
  const id = useId();
  const [status, setStatus] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const files = new FormData(event.currentTarget).getAll('screenshots') as File[];
    const names = files.filter((file) => file.name !== '').map((file) => file.name);
    setStatus(names.length === 0 ? 'Sending the request…' : `Sending the request with ${names.join(', ')}…`);
  };

  return (
    <form onSubmit={onSubmit} onReset={() => setStatus('')} style={{ width: '100%', maxWidth: 380 }}>
      <FileField accept='image/*' multiple>
        <FileFieldTarget style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
            <Label htmlFor={`${id}-message`}>What went wrong?</Label>
            <TextArea id={`${id}-message`} name='message' rows={4} style={{ width: '100%' }} required aria-describedby={`${id}-hint`} />
            <HelperText id={`${id}-hint`}>Paste a screenshot right into the message, or drop it on the form.</HelperText>
          </div>
          <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
            <Label htmlFor={`${id}-screenshots`}>Screenshots</Label>
            <TextField size='sm'>
              <FileFieldTrigger variant='secondary' appearance='ghost'>
                <FileFieldInput id={`${id}-screenshots`} name='screenshots' />
                <Icon size='xs'><PaperclipIcon /></Icon>
                Attach
              </FileFieldTrigger>
              <FileFieldValue placeholder='No screenshots' />
              <FileFieldClear square aria-label='Clear screenshots'>
                <Icon size='xs'><XIcon /></Icon>
              </FileFieldClear>
            </TextField>
          </div>
          <div style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
            <Button type='submit' size='sm'>Send request</Button>
            <Button type='reset' size='sm' variant='secondary' appearance='transparent'>Reset</Button>
          </div>
          <Text textStyle='caption' role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
        </FileFieldTarget>
      </FileField>
    </form>
  );
}
