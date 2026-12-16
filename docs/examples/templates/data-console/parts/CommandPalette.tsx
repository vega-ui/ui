import { useId, useState, type ReactNode } from 'react';
import {
  Combobox,
  ComboboxInput,
  ComboboxListbox,
  Heading,
  Icon,
  Kbd,
  KbdShortcut,
  ListboxGroup,
  ListboxOption,
  Text,
  TextField,
} from '@vega-ui/react';
import { FilePlusIcon, FlagIcon, SearchIcon, TrendingUpIcon } from '@vega-ui/icons';
import type { PageId } from '../data';
import type { Intent } from '../pages/types';
import { CloseButton } from './CloseButton';
import { ResponsiveDialog, ResponsiveDialogContent } from './ResponsiveDialog';
import { navigation } from './Sidebar';

interface Command {
  id: string
  label: string
  icon: ReactNode
  page: PageId
  intent?: Intent
  keys?: string[]
}

const pageCommands: Command[] = navigation.map((item) => ({
  id: item.id,
  label: item.label,
  icon: item.icon,
  page: item.id,
  keys: ['⌥', item.digit],
}));

const actionCommands: Command[] = [
  { id: 'new-report', label: 'Generate a report', icon: <FilePlusIcon />, page: 'reports', intent: 'new-report' },
  { id: 'flagged-orders', label: 'Review flagged orders', icon: <FlagIcon />, page: 'orders', intent: 'flagged-orders' },
  { id: 'income', label: 'Show income transactions', icon: <TrendingUpIcon />, page: 'transactions', intent: 'income' },
];

const commands = [...pageCommands, ...actionCommands];

const matches = (command: Command, query: string) => command.label.toLowerCase().includes(query.trim().toLowerCase());

function CommandOption({ command, first }: { command: Command, first: boolean }) {
  return (
    <ListboxOption value={command.id} label={command.label} autoFocus={first} className='dataConsoleCommand'>
      <Icon size='sm' className='dataConsoleMuted'>{command.icon}</Icon>
      <span className='dataConsoleCommandLabel'>{command.label}</span>
      {command.keys && (
        <KbdShortcut textStyle='caption' aria-hidden='true' className='dataConsoleCommandKeys'>
          {command.keys.map((key) => <Kbd key={key}>{key}</Kbd>)}
        </KbdShortcut>
      )}
    </ListboxOption>
  );
}

interface CommandGroupProps {
  title: string
  items: Command[]
}

function CommandGroup({ title, items }: CommandGroupProps) {
  const titleId = useId();
  if (items.length === 0) return null;

  return (
    <ListboxGroup aria-labelledby={titleId}>
      <Text id={titleId} textStyle='caption' className='dataConsoleCommandGroup'>{title}</Text>
      {items.map((command, index) => <CommandOption key={command.id} command={command} first={index === 0} />)}
    </ListboxGroup>
  );
}

interface CommandPaletteProps {
  container: HTMLElement | null
  compact: boolean
  open: boolean
  onChangeOpen(open: boolean): void
  onRun(page: PageId, intent?: Intent): void
}

export function CommandPalette({ container, compact, open, onChangeOpen, onRun }: CommandPaletteProps) {
  const titleId = useId();
  const hintId = useId();
  const [query, setQuery] = useState('');
  const pages = pageCommands.filter((command) => matches(command, query));
  const actions = actionCommands.filter((command) => matches(command, query));
  const empty = pages.length === 0 && actions.length === 0;

  const [lastOpen, setLastOpen] = useState(open);

  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setQuery('');
  }

  const run = (id: string | null) => {
    const command = commands.find((item) => item.id === id);
    if (command === undefined) return;

    onChangeOpen(false);
    onRun(command.page, command.intent);
  };

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} className='dataConsolePalette' sheetClassName='dataConsolePaletteSheet'>
        <div className='dataConsolePaletteHeader'>
          <Heading id={titleId} as='h2' textStyle='title-sm'>Search</Heading>
          <Text id={hintId} textStyle='caption' className='dataConsolePaletteHints'>
            <span><KbdShortcut textStyle='caption'><Kbd>↑</Kbd><Kbd>↓</Kbd></KbdShortcut> move</span>
            <span><KbdShortcut textStyle='caption'><Kbd>↵</Kbd></KbdShortcut> open</span>
            <span><KbdShortcut textStyle='caption'><Kbd>esc</Kbd></KbdShortcut> close</span>
          </Text>
          <CloseButton label='Close search' onClick={() => onChangeOpen(false)} />
        </div>
        <Combobox size='sm' value={null} onChangeValue={run} open={open && !empty}>
          <TextField size='sm'>
            <Icon size='sm' aria-hidden className='dataConsoleFieldIcon'><SearchIcon /></Icon>
            <ComboboxInput
              aria-label='Search pages and actions'
              aria-describedby={hintId}
              placeholder='Go to a page or run an action'
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
          </TextField>
          <ComboboxListbox aria-label='Pages and actions' className='dataConsolePaletteList'>
            <CommandGroup title='Go to' items={pages} />
            <CommandGroup title='Actions' items={actions} />
          </ComboboxListbox>
        </Combobox>
        {empty && (
          <Text textStyle='body-sm' role='status' className='dataConsolePaletteEmpty'>
            Nothing matches “{query}”. Try “orders” or “report”.
          </Text>
        )}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

export function SearchHint() {
  return (
    <KbdShortcut textStyle='caption' aria-hidden='true'>
      <Kbd>⌘</Kbd><Kbd>K</Kbd>
    </KbdShortcut>
  );
}
