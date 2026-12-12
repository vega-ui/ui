import { Button, HelperText, Kbd, KbdShortcut, Label, Text, TextArea } from '@vega-ui/react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';

export default function SendOnEnter() {
  const [sent, setSent] = useState(0);

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const message = String(new FormData(form).get('message')).trim();
    if (message === '') return;

    setSent((count) => count + 1);
    form.reset();
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%' }}>
      <Label htmlFor='project-message'>Message to the project</Label>
      <TextArea
        id='project-message'
        name='message'
        rows={3}
        style={{ width: '100%' }}
        placeholder='Share an update with the team'
        aria-describedby='project-message-hint'
        onKeyDown={onKeyDown}
      />
      <HelperText id='project-message-hint'>
        Press <Kbd textStyle='body-sm'>Enter</Kbd> to send,{' '}
        <KbdShortcut textStyle='body-sm'>
          <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd>
        </KbdShortcut>{' '}
        for a new line.
      </HelperText>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)', marginBlockStart: 'var(--spacing-6)' }}>
        <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>
          {sent === 0 ? '' : `${sent} sent`}
        </Text>
        <Button type='submit'>Send</Button>
      </div>
    </form>
  );
}
