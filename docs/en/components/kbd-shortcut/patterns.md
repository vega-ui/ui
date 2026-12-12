# KbdShortcut Patterns

## One Plate For A Shortcut

When to use:

- keys are pressed together: shortcuts in menus, lists and hints

Composition notes:

- put one `Kbd` per key in `KbdShortcut`; separators like `+` are optional
- set `textStyle` on `KbdShortcut` only

Trade-offs:

- reads as one shortcut and matches the HTML specification for a combination
- a long shortcut can overflow a narrow column instead of wrapping

<!-- example: kbd-shortcut/basic-usage.tsx -->
```tsx
import { Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function BasicUsage() {
  return (
    <Text asChild textStyle='body-sm'>
      <p>
        Show all commands with{' '}
        <KbdShortcut textStyle='body-sm'>
          <Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd>+<Kbd>P</Kbd>
        </KbdShortcut>
        .
      </p>
    </Text>
  );
}
```
<!-- /example -->

## Shortcut Next To A Command

When to use:

- a button or a menu item has a shortcut that users can learn

Composition notes:

- put the real shortcut in `aria-keyshortcuts` on the control
- mark the visual `KbdShortcut` with `aria-hidden`
- keep the shortcut visible somewhere other than the tooltip for touch users when it matters

Trade-offs:

- screen readers hear the shortcut once, from `aria-keyshortcuts`
- the app still has to handle the keys itself

<!-- example: kbd-shortcut/tooltip-shortcut.tsx -->
```tsx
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
```
<!-- /example -->
