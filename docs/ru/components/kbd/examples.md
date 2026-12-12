# Kbd: примеры

## Базовый

### Базовый: клавиши по очереди

Отдельные плашки для клавиш, которые нажимают одну за другой. Здесь `Ctrl` и `K` показаны двумя клавишами, а `G`, затем `P` — последовательность.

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

## Контролируемый/с состоянием

### Контролируемый/с состоянием: подпись под платформу

`Kbd` ничего не знает о платформе. Этот пример после монтирования проверяет `navigator.platform` и показывает `⌘` на устройствах Apple и `Ctrl` на остальных. Символ `⌘` скрыт от скринридеров, а его название добавлено через `VisuallyHidden`.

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

## Форма/интеграция

### Форма/интеграция: отправка по Enter

Поясняющий текст, связанный через `aria-describedby`, сообщает, что `Enter` отправляет сообщение, а `Shift` + `Enter`, показанное через [KbdShortcut](../kbd-shortcut/), добавляет строку. Текстовое поле обрабатывает обе клавиши в `onKeyDown` и пропускает `Enter`, пока метод ввода набирает символ.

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
