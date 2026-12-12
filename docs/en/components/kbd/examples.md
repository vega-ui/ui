# Kbd Examples

## Basic

### Basic: keys in a sequence

Separate plates for keys pressed one after another. `Ctrl` and `K` are shown as two keys here, and `G` then `P` is a sequence.

<!-- example: kbd/sibling-keys.tsx -->
```tsx
import { Kbd, Text } from '@vega-ui/react';

export default function SiblingKeys() {
  return (
    <Text asChild textStyle='body'>
      <p style={{ maxWidth: '60ch' }}>
        Press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> to open the command menu, or <Kbd>G</Kbd> then <Kbd>P</Kbd> to go to
        your projects.
      </p>
    </Text>
  );
}
```
<!-- /example -->

## Controlled/Stateful

### Controlled/Stateful: label picked from the platform

`Kbd` does not know the platform. This example checks `navigator.platform` after mount and shows `⌘` on Apple devices and `Ctrl` elsewhere. The `⌘` symbol is hidden from screen readers and named with `VisuallyHidden`.

<!-- example: kbd/platform-label.tsx -->
```tsx
import { Kbd, Text, VisuallyHidden } from '@vega-ui/react';
import { useEffect, useState } from 'react';

export default function PlatformLabel() {
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  return (
    <Text asChild textStyle='body'>
      <p>
        Press{' '}
        <Kbd>
          {isMac ? (
            <>
              <span aria-hidden='true'>⌘</span>
              <VisuallyHidden>Command</VisuallyHidden>
            </>
          ) : 'Ctrl'}
        </Kbd>{' '}
        <Kbd>K</Kbd> to search projects.
      </p>
    </Text>
  );
}
```
<!-- /example -->

## Form/Integration

### Form/Integration: send on Enter

The helper text, linked with `aria-describedby`, tells users that `Enter` sends the message and `Shift` + `Enter` adds a line, shown with [KbdShortcut](../kbd-shortcut/). The text area handles both keys in `onKeyDown` and skips `Enter` while an input method is composing.

<!-- example: kbd/send-on-enter.tsx -->
```tsx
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
```
<!-- /example -->
