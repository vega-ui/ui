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
