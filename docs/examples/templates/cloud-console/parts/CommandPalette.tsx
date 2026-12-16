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
import {
  ArrowUpCircleIcon,
  BellPlusIcon,
  BrushCleaningIcon,
  CpuIcon,
  GlobeIcon,
  KeyRoundIcon,
  PlusIcon,
  PowerIcon,
  RotateCwIcon,
  SearchIcon,
  ServerIcon,
  SparklesIcon,
  UserPlusIcon,
  WandSparklesIcon,
} from '@vega-ui/icons';
import { LATEST_VERSION } from '../data';
import { useConsole, type Route } from '../lib/context';
import { kindLabels, kindOf } from '../lib/services';
import { useClusters, useLive } from '../lib/store';
import { useClusterActions } from '../lib/useClusterActions';
import { CloseButton } from './common';
import { navigation } from './Navigation';
import { ResponsiveDialog } from './ResponsiveDialog';

interface Command {
  id: string
  label: string
  hint?: string
  icon: ReactNode
  run(): void
  keys?: string[]
}

const RESULT_LIMIT = 6;

const matches = (command: Command, query: string) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter((word) => word !== '');
  const text = `${command.label} ${command.hint ?? ''}`.toLowerCase();
  return words.every((word) => text.includes(word));
};

function CommandOption({ command }: { command: Command }) {
  return (
    <ListboxOption value={command.id} label={command.label} className='cloudConsoleCommand'>
      <Icon size='sm' className='cloudConsoleMuted'>{command.icon}</Icon>
      <span className='cloudConsoleCommandLabel cloudConsoleTruncate'>{command.label}</span>
      {command.hint && <Text textStyle='caption' className='cloudConsoleOptionHint cloudConsoleNoWrap'>{command.hint}</Text>}
      {command.keys && (
        <KbdShortcut textStyle='caption' aria-hidden='true' className='cloudConsoleCommandKeys'>
          {command.keys.map((key) => <Kbd key={key}>{key}</Kbd>)}
        </KbdShortcut>
      )}
    </ListboxOption>
  );
}

function CommandGroup({ title, items }: { title: string, items: Command[] }) {
  const titleId = useId();
  if (items.length === 0) return null;

  return (
    <ListboxGroup aria-labelledby={titleId}>
      <Text id={titleId} textStyle='caption' className='cloudConsoleCommandGroup'>{title}</Text>
      {items.map((command) => <CommandOption key={command.id} command={command} />)}
    </ListboxGroup>
  );
}

interface CommandPaletteProps {
  open: boolean
  onChangeOpen(open: boolean): void
}

export function CommandPalette({ open, onChangeOpen }: CommandPaletteProps) {
  const { cdn, navigate, notify, create, aiData, distributions } = useConsole();
  const { tick } = useLive();
  const actions = useClusterActions();
  const titleId = useId();
  const hintId = useId();
  const clusters = useClusters();
  const [query, setQuery] = useState('');
  const searching = query.trim() !== '';
  const distributionList = distributions.state.status === 'ready' ? distributions.state.data : [];
  const ai = aiData.state.status === 'ready' ? aiData.state.data : null;

  const go = (route: Route) => () => navigate(route);

  const pageCommands: Command[] = navigation.map((item) => ({
    id: `page-${item.id}`,
    label: item.label,
    icon: item.icon,
    run: go({ page: item.id }),
    keys: ['G', item.key.toUpperCase()],
  }));

  const purge = async (id: string, name: string) => {
    try {
      const next = await cdn.purge(id, 'all', [], tick);
      distributions.update(distributionList.map((item) => (item.id === id ? next : item)));
      notify({
        tone: 'success',
        title: `Cache purged on ${name}`,
        description: 'Edge locations fetch fresh copies on the next request.',
        action: { label: 'Undo', onAction: async () => { await cdn.purge(id, 'prefetch', ['/'], tick); notify({ tone: 'info', title: 'Cache warmed again', description: name }); } },
      });
    } catch (error) {
      notify({ tone: 'error', title: 'Not purged', description: error instanceof Error ? error.message : undefined });
    }
  };

  const setEnabled = async (id: string, name: string, enabled: boolean) => {
    try {
      const next = await cdn.setEnabled(id, enabled, tick);
      distributions.update(distributionList.map((item) => (item.id === id ? next : item)));
      notify({ tone: 'success', title: enabled ? `${name} is on` : `${name} is off`, action: { label: 'Undo', onAction: () => setEnabled(id, name, !enabled) } });
    } catch (error) {
      notify({ tone: 'error', title: 'Nothing changed', description: error instanceof Error ? error.message : undefined });
    }
  };

  const generalActions: Command[] = [
    { id: 'create-cluster', label: 'Create cluster', icon: <PlusIcon />, run: () => create('cluster') },
    { id: 'deploy-model', label: 'Deploy model…', icon: <SparklesIcon />, run: () => create('model') },
    { id: 'fine-tune', label: 'New fine-tune…', icon: <WandSparklesIcon />, run: () => create('fine-tune') },
    { id: 'add-cdn', label: 'Add CDN distribution…', icon: <GlobeIcon />, run: () => create('distribution') },
    { id: 'launch-gpu', label: 'Launch GPU cluster…', icon: <CpuIcon />, run: () => create('gpu') },
    { id: 'rule', label: 'New alert rule', icon: <BellPlusIcon />, run: go({ page: 'settings', tab: 'alerts', intent: 'new-rule' }) },
    { id: 'invite', label: 'Invite a member', icon: <UserPlusIcon />, run: go({ page: 'settings', tab: 'team', intent: 'invite' }) },
    { id: 'key', label: 'Create an API key', icon: <KeyRoundIcon />, run: go({ page: 'settings', tab: 'keys', intent: 'new-key' }) },
  ];

  const resourceActions: Command[] = [
    ...clusters.flatMap((cluster) => [
      ...(cluster.health === 'offline' ? [] : [{ id: `restart-${cluster.id}`, label: `Restart ${cluster.name}`, hint: 'Cluster', icon: <RotateCwIcon />, run: () => actions.restart([cluster]) }]),
      ...(cluster.version === LATEST_VERSION ? [] : [{ id: `update-${cluster.id}`, label: `Update ${cluster.name} to ${LATEST_VERSION}`, hint: 'Cluster', icon: <ArrowUpCircleIcon />, run: () => actions.upgrade([cluster]) }]),
    ]),
    ...distributionList.flatMap((distribution) => [
      { id: `purge-${distribution.id}`, label: `Purge cache on ${distribution.name}`, hint: 'CDN', icon: <BrushCleaningIcon />, run: () => purge(distribution.id, distribution.name) },
      { id: `toggle-${distribution.id}`, label: `${distribution.enabled ? 'Turn off' : 'Turn on'} ${distribution.name}`, hint: 'CDN', icon: <PowerIcon />, run: () => setEnabled(distribution.id, distribution.name, !distribution.enabled) },
    ]),
  ];

  const resources = [
    ...clusters.map((cluster) => ({ id: cluster.id, name: cluster.name, hint: `${cluster.region} · ${cluster.version}` })),
    ...distributionList.map((distribution) => ({ id: distribution.id, name: distribution.name, hint: distribution.config.origins[0]?.address ?? '' })),
    ...(ai?.endpoints ?? []).map((endpoint) => ({ id: endpoint.id, name: endpoint.name, hint: 'Model endpoint' })),
    ...(ai?.jobs ?? []).map((job) => ({ id: job.id, name: job.name, hint: 'AI job' })),
  ];
  const resourceIcons = { cluster: <ServerIcon />, distribution: <GlobeIcon />, endpoint: <SparklesIcon />, job: <WandSparklesIcon />, gpu: <CpuIcon /> };
  const serviceCommands: Command[] = resources.map((resource) => ({
    id: `service-${resource.id}`,
    label: resource.name,
    hint: resource.hint || kindLabels[kindOf(resource.id)],
    icon: resourceIcons[kindOf(resource.id)],
    run: go({ page: 'services', serviceId: resource.id }),
  }));

  const pages = pageCommands.filter((command) => matches(command, query));
  const services = searching ? serviceCommands.filter((command) => matches(command, query)).slice(0, RESULT_LIMIT) : [];
  const actionResults = searching
    ? [...resourceActions, ...generalActions].filter((command) => matches(command, query)).slice(0, RESULT_LIMIT)
    : generalActions.slice(0, 4);
  const all = [...pages, ...services, ...actionResults];
  const empty = all.length === 0;

  const changeOpen = (next: boolean) => {
    onChangeOpen(next);
    if (next) setQuery('');
  };

  const run = (id: string | number | null) => {
    const command = all.find((item) => item.id === id);
    if (command === undefined) return;

    onChangeOpen(false);
    command.run();
  };

  return (
    <ResponsiveDialog open={open} onChangeOpen={changeOpen} aria-labelledby={titleId} className='cloudConsolePalette' closedBy='any'>
        <div className='cloudConsolePaletteHeader'>
          <Heading id={titleId} as='h2' textStyle='title-sm'>Search</Heading>
          <Text id={hintId} textStyle='caption' className='cloudConsolePaletteHints'>
            <span><KbdShortcut textStyle='caption'><Kbd>↑</Kbd><Kbd>↓</Kbd></KbdShortcut> move</span>
            <span><KbdShortcut textStyle='caption'><Kbd>↵</Kbd></KbdShortcut> run</span>
            <span><KbdShortcut textStyle='caption'><Kbd>esc</Kbd></KbdShortcut> close</span>
          </Text>
          <CloseButton label='Close search' onClick={() => changeOpen(false)} />
        </div>
        <Combobox size='sm' value={null} onChangeValue={run} open={open && !empty}>
          <TextField size='sm'>
            <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
            <ComboboxInput
              aria-label='Search services and actions'
              aria-describedby={hintId}
              placeholder='Find a service or run an action, like “restart prod”'
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
          </TextField>
          <ComboboxListbox aria-label='Results' className='cloudConsolePaletteList'>
            <CommandGroup title='Services' items={services} />
            <CommandGroup title='Actions' items={actionResults} />
            <CommandGroup title='Go to' items={pages} />
          </ComboboxListbox>
        </Combobox>
        {empty && (
          <Text textStyle='body-sm' role='status' className='cloudConsolePaletteEmpty'>
            Nothing matches “{query}”. Try a service name, or an action like “purge” or “deploy”.
          </Text>
        )}
    </ResponsiveDialog>
  );
}

const shortcuts: { keys: string[], label: string }[] = [
  { keys: ['⌘', 'K'], label: 'Find services and run actions' },
  { keys: ['G', 'O'], label: 'Go to Overview' },
  { keys: ['G', 'S'], label: 'Go to Services' },
  { keys: ['G', 'A'], label: 'Go to Activity' },
  { keys: ['G', 'B'], label: 'Go to Billing' },
  { keys: ['G', 'E'], label: 'Go to Settings' },
  { keys: ['?'], label: 'Show this list' },
  { keys: ['Esc'], label: 'Close a panel or dialog' },
];

interface ShortcutsDialogProps {
  open: boolean
  onChangeOpen(open: boolean): void
}

export function ShortcutsDialog({ open, onChangeOpen }: ShortcutsDialogProps) {
  const titleId = useId();

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-labelledby={titleId} closedBy='any'>
        <div className='cloudConsoleDialogHeader'>
          <Heading id={titleId} as='h2' textStyle='title'>Keyboard shortcuts</Heading>
          <CloseButton onClick={() => onChangeOpen(false)} />
        </div>
        <dl className='cloudConsoleShortcuts'>
          {shortcuts.map((shortcut) => (
            <div key={shortcut.label} className='cloudConsoleShortcut'>
              <Text asChild textStyle='body-sm'><dt>{shortcut.label}</dt></Text>
              <dd>
                <KbdShortcut textStyle='caption'>
                  {shortcut.keys.map((key) => <Kbd key={key}>{key}</Kbd>)}
                </KbdShortcut>
              </dd>
            </div>
          ))}
        </dl>
        <Text textStyle='caption' className='cloudConsoleMuted'>
          Shortcuts work anywhere in the console except while typing in a field.
        </Text>
    </ResponsiveDialog>
  );
}
