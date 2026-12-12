# KbdShortcut: паттерны

## Одна плашка на сочетание

Когда использовать:

- клавиши нажимают вместе: сочетания в меню, списках и подсказках

Заметки о композиции:

- положите по `Kbd` на клавишу в `KbdShortcut`; разделители вроде `+` — по желанию
- `textStyle` задавайте только `KbdShortcut`

Компромиссы:

- читается как одно сочетание и соответствует тому, как спецификация HTML его описывает
- длинное сочетание в узкой колонке не переносится, а выходит за её край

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

## Сочетание рядом с командой

Когда использовать:

- у кнопки или пункта меню есть сочетание, которое пользователь может запомнить

Заметки о композиции:

- настоящее сочетание укажите в `aria-keyshortcuts` контрола
- видимый `KbdShortcut` пометьте `aria-hidden`
- если сочетание важно, покажите его не только в подсказке, иначе на сенсорных экранах его не увидят

Компромиссы:

- скринридер слышит сочетание один раз, из `aria-keyshortcuts`
- обрабатывать клавиши приложению всё равно придётся самому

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
