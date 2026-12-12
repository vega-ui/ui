import { Button, Icon, Kbd, KbdShortcut, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vega-ui/react';
import { Redo2Icon, Undo2Icon } from '@vega-ui/icons';
import { type ReactNode, useState } from 'react';

const actions: { label: string, keyshortcuts: string, keys: string[], icon: ReactNode }[] = [
  { label: 'Undo', keyshortcuts: 'Control+Z', keys: ['Ctrl', 'Z'], icon: <Undo2Icon /> },
  { label: 'Redo', keyshortcuts: 'Control+Shift+Z', keys: ['Ctrl', 'Shift', 'Z'], icon: <Redo2Icon /> },
];

export default function TooltipShortcut() {
  const [lastAction, setLastAction] = useState('');

  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--spacing-4)' }}>
      <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
        {actions.map((action) => (
          <Tooltip key={action.label}>
            <TooltipTrigger asChild>
              <Button
                square
                size='sm'
                variant='secondary'
                appearance='transparent'
                aria-label={action.label}
                aria-keyshortcuts={action.keyshortcuts}
                onClick={() => setLastAction(action.label)}
              >
                <Icon>{action.icon}</Icon>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <Text textStyle='body-sm' style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--spacing-4)' }}>
                {action.label}
                <KbdShortcut textStyle='caption' aria-hidden='true'>
                  {action.keys.map((key) => <Kbd key={key}>{key}</Kbd>)}
                </KbdShortcut>
              </Text>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>
        {lastAction === '' ? 'Hover or focus a button to see its shortcut' : `${lastAction} done`}
      </Text>
    </div>
  );
}
