# KbdShortcut: примеры

## Базовый

### Базовый: список сочетаний

Список команд редактора с сочетаниями клавиш. Каждое сочетание — `KbdShortcut` с названиями клавиш текстом, поэтому скринридер читает его как «Ctrl плюс P».

<!-- example: kbd-shortcut/shortcuts-list.tsx -->
```tsx
import { Heading, Kbd, KbdShortcut, Text } from '@vega-ui/react';
import { Fragment } from 'react';

const shortcuts = [
  { command: 'Search files', keys: ['Ctrl', 'P'] },
  { command: 'Show all commands', keys: ['Ctrl', 'Shift', 'P'] },
  { command: 'Toggle sidebar', keys: ['Ctrl', 'B'] },
  { command: 'Go to line', keys: ['Ctrl', 'G'] },
  { command: 'Close editor', keys: ['Ctrl', 'W'] },
];

export default function ShortcutsList() {
  return (
    <section aria-labelledby='editor-shortcuts-title' style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 400 }}>
      <Heading as='h3' textStyle='title' id='editor-shortcuts-title'>Editor shortcuts</Heading>
      <dl style={{ display: 'grid', margin: 0 }}>
        {shortcuts.map((shortcut, index) => (
          <div
            key={shortcut.command}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--spacing-8)',
              paddingBlock: 'var(--spacing-5)',
              borderBlockStart: index === 0 ? 'none' : '1px solid var(--separator-opaque)',
            }}
          >
            <Text asChild textStyle='body'>
              <dt>{shortcut.command}</dt>
            </Text>
            <dd style={{ margin: 0 }}>
              <KbdShortcut textStyle='body-sm'>
                {shortcut.keys.map((key, keyIndex) => (
                  <Fragment key={key}>
                    {keyIndex > 0 && '+'}
                    <Kbd>{key}</Kbd>
                  </Fragment>
                ))}
              </KbdShortcut>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
```
<!-- /example -->

## Раскладка/оверлей

### Раскладка/оверлей: сочетания в меню

У каждого `MenuItem` сочетание указано в `aria-keyshortcuts`, и скринридер его объявляет. `KbdShortcut` здесь только визуальная подсказка, поэтому он скрыт через `aria-hidden` и прижат к концу строки через `marginInlineStart: 'auto'`.

<!-- example: kbd-shortcut/menu-item-shortcut.tsx -->
```tsx
import { Button, Kbd, KbdShortcut, Menu, MenuContent, MenuItem, MenuTrigger, Separator, Text } from '@vega-ui/react';
import { Fragment, useState } from 'react';

const commands = [
  { label: 'New project', keyshortcuts: 'Control+N', keys: ['Ctrl', 'N'] },
  { label: 'Open project', keyshortcuts: 'Control+O', keys: ['Ctrl', 'O'] },
  { label: 'Save all', keyshortcuts: 'Control+Shift+S', keys: ['Ctrl', 'Shift', 'S'] },
];

export default function MenuItemShortcut() {
  const [status, setStatus] = useState('No command run yet');

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-4)' }}>
      <Menu>
        <MenuTrigger asChild>
          <Button size='sm' variant='secondary' appearance='ghost'>File</Button>
        </MenuTrigger>
        <MenuContent style={{ minWidth: 240 }}>
          {commands.map((command) => (
            <MenuItem
              key={command.label}
              aria-keyshortcuts={command.keyshortcuts}
              onClick={() => setStatus(`${command.label} ran`)}
            >
              {command.label}
              <KbdShortcut textStyle='body-sm' aria-hidden='true' style={{ marginInlineStart: 'auto' }}>
                {command.keys.map((key, index) => (
                  <Fragment key={key}>
                    {index > 0 && '+'}
                    <Kbd>{key}</Kbd>
                  </Fragment>
                ))}
              </KbdShortcut>
            </MenuItem>
          ))}
          <Separator />
          <MenuItem onClick={() => setStatus('Settings opened')}>Settings</MenuItem>
        </MenuContent>
      </Menu>
      <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
    </div>
  );
}
```
<!-- /example -->

## Пограничный случай

### Пограничный случай: символы с произносимыми названиями

В сочетаниях Apple используются символы, которые скринридер может прочитать странно или пропустить. Каждый символ скрыт через `aria-hidden`, а за ним идёт название в `VisuallyHidden`, поэтому сочетание читается как «Option Shift Command V».

<!-- example: kbd-shortcut/symbol-names.tsx -->
```tsx
import { Kbd, KbdShortcut, Text, VisuallyHidden } from '@vega-ui/react';

const keyNames: Record<string, string> = {
  '⌘': 'Command',
  '⌥': 'Option',
  '⇧': 'Shift',
  '⌃': 'Control',
};

const shortcuts = [
  { command: 'Paste without formatting', keys: ['⌥', '⇧', '⌘', 'V'] },
  { command: 'Lock the screen', keys: ['⌃', '⌘', 'Q'] },
];

export default function SymbolNames() {
  return (
    <dl style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 400, margin: 0 }}>
      {shortcuts.map((shortcut) => (
        <div key={shortcut.command} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
          <Text asChild textStyle='body'>
            <dt>{shortcut.command}</dt>
          </Text>
          <dd style={{ margin: 0 }}>
            <KbdShortcut textStyle='body-sm'>
              {shortcut.keys.map((key) => {
                const name = keyNames[key];
                if (name === undefined) return <Kbd key={key}>{key}</Kbd>;

                return (
                  <Kbd key={key}>
                    <span aria-hidden='true'>{key}</span>
                    <VisuallyHidden>{name}</VisuallyHidden>
                  </Kbd>
                );
              })}
            </KbdShortcut>
          </dd>
        </div>
      ))}
    </dl>
  );
}
```
<!-- /example -->
