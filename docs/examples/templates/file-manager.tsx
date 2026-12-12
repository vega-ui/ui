import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import {
  Avatar,
  AvatarFallback,
  Button,
  Card,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxIndicator,
  CheckboxInput,
  Dialog,
  DialogClose,
  DialogContent,
  FileField,
  FileFieldInput,
  FileFieldTrigger,
  FileTarget,
  Heading,
  HelperText,
  Icon,
  Label,
  Link,
  Meter,
  MeterTrack,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Separator,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
  TextField,
  TextFieldInput,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
  VisuallyHidden,
} from '@vega-ui/react';
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  DownloadIcon,
  FileArchiveIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileVideoIcon,
  FolderIcon,
  FolderInputIcon,
  FolderPlusIcon,
  LayoutGridIcon,
  ListIcon,
  MinusIcon,
  PencilIcon,
  Share2Icon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import './file-manager.css';

type Kind = 'folder' | 'doc' | 'sheet' | 'image' | 'pdf' | 'video' | 'archive';
type SortKey = 'name' | 'modified' | 'size';

interface Item {
  id: string
  name: string
  kind: Kind
  parent: string
  owner: string
  modified: number
  size: number
}

const ROOT = 'root';
const ME = 'elena';
const KB = 1000;
const MB = KB * 1000;
const GB = MB * 1000;
const QUOTA = 15 * GB;
const BACKUPS = 8.6 * GB;
const NOW = Date.parse('2026-11-04T10:30:00Z');

const people: Record<string, { name: string, initials: string }> = {
  elena: { name: 'Elena Moreau', initials: 'EM' },
  omar: { name: 'Omar Haddad', initials: 'OH' },
  lena: { name: 'Lena Fischer', initials: 'LF' },
};

const kinds: Record<Kind, { label: string, icon: ReactNode, color: string }> = {
  folder: { label: 'Folder', icon: <FolderIcon />, color: 'var(--color-primary-500)' },
  doc: { label: 'Document', icon: <FileTextIcon />, color: 'var(--color-sapphirine-accent-500)' },
  sheet: { label: 'Spreadsheet', icon: <FileSpreadsheetIcon />, color: 'var(--color-green-accent-500)' },
  image: { label: 'Image', icon: <FileImageIcon />, color: 'var(--color-amber-accent-500)' },
  pdf: { label: 'PDF', icon: <FileTextIcon />, color: 'var(--color-red-accent-500)' },
  video: { label: 'Video', icon: <FileVideoIcon />, color: 'var(--color-purple-accent-500)' },
  archive: { label: 'Archive', icon: <FileArchiveIcon />, color: 'var(--label-secondary)' },
};

const extensions: Record<string, Kind> = {
  doc: 'doc', docx: 'doc', txt: 'doc', md: 'doc',
  xls: 'sheet', xlsx: 'sheet', csv: 'sheet',
  png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', svg: 'image', webp: 'image',
  pdf: 'pdf',
  mp4: 'video', mov: 'video', webm: 'video',
  zip: 'archive', rar: 'archive', gz: 'archive',
};

const at = (date: string) => Date.parse(`${date}Z`);

const initialItems: Item[] = [
  { id: 'design', name: 'Design', kind: 'folder', parent: ROOT, owner: 'elena', modified: at('2026-11-03T15:20'), size: 0 },
  { id: 'marketing', name: 'Marketing', kind: 'folder', parent: ROOT, owner: 'omar', modified: at('2026-10-28T11:05'), size: 0 },
  { id: 'finance', name: 'Finance', kind: 'folder', parent: ROOT, owner: 'omar', modified: at('2026-10-12T09:40'), size: 0 },
  { id: 'roadmap', name: 'Q4 roadmap.pdf', kind: 'pdf', parent: ROOT, owner: 'elena', modified: at('2026-11-04T09:12'), size: 3.2 * MB },
  { id: 'offsite', name: 'Team offsite.jpg', kind: 'image', parent: ROOT, owner: 'lena', modified: at('2026-10-30T17:48'), size: 5.8 * MB },
  { id: 'notes', name: 'Interview notes.docx', kind: 'doc', parent: ROOT, owner: 'elena', modified: at('2026-11-02T14:02'), size: 312 * KB },
  { id: 'pricing', name: 'Pricing model.xlsx', kind: 'sheet', parent: ROOT, owner: 'omar', modified: at('2026-10-21T08:30'), size: 680 * KB },
  { id: 'brand', name: 'Brand assets', kind: 'folder', parent: 'design', owner: 'omar', modified: at('2026-10-19T10:00'), size: 0 },
  { id: 'flows', name: 'Checkout v3 flows.pdf', kind: 'pdf', parent: 'design', owner: 'lena', modified: at('2026-11-03T15:20'), size: 12.6 * MB },
  { id: 'session', name: 'Usability session 1.mp4', kind: 'video', parent: 'design', owner: 'lena', modified: at('2026-11-01T13:15'), size: 418 * MB },
  { id: 'empty', name: 'Empty states.png', kind: 'image', parent: 'design', owner: 'elena', modified: at('2026-10-29T16:40'), size: 2.1 * MB },
  { id: 'logo', name: 'logo-primary.svg', kind: 'image', parent: 'brand', owner: 'omar', modified: at('2026-10-19T10:00'), size: 48 * KB },
  { id: 'guidelines', name: 'Brand guidelines.pdf', kind: 'pdf', parent: 'brand', owner: 'omar', modified: at('2026-10-18T12:25'), size: 8.4 * MB },
  { id: 'launch', name: 'Launch plan.docx', kind: 'doc', parent: 'marketing', owner: 'omar', modified: at('2026-10-28T11:05'), size: 840 * KB },
  { id: 'campaign', name: 'Campaign assets.zip', kind: 'archive', parent: 'marketing', owner: 'lena', modified: at('2026-10-24T09:50'), size: 156 * MB },
  { id: 'budget', name: 'Q4 budget.xlsx', kind: 'sheet', parent: 'finance', owner: 'omar', modified: at('2026-10-12T09:40'), size: 1.2 * MB },
  { id: 'invoices', name: 'Invoices 2026.zip', kind: 'archive', parent: 'finance', owner: 'omar', modified: at('2026-10-02T18:10'), size: 24 * MB },
];

const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });

const field = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-3)', alignContent: 'start' } as const;
const closeButton = { flexShrink: 0, '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;
const dialogHeader = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' } as const;
const actions = { display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 'var(--spacing-4)' } as const;
const ghost = { variant: 'secondary', appearance: 'ghost' } as const;
const quiet = { variant: 'secondary', appearance: 'transparent' } as const;
const nowrap = { whiteSpace: 'nowrap' } as const;
const tabular = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const;

const destructive = {
  '--button-background-color': 'var(--color-red-accent-500)',
  '--button-background-color-hover': 'var(--color-red-accent-600)',
  '--button-background-color-active': 'var(--color-red-accent-700)',
} as CSSProperties;

const formatSize = (bytes: number) => formatFileSize(bytes, 'en-US');

const formatModified = (time: number) => {
  if (dayFormat.format(time) === dayFormat.format(NOW)) return `Today, ${timeFormat.format(time)}`;

  return dayFormat.format(time);
};

const kindOf = (name: string): Kind => extensions[name.split('.').pop()?.toLowerCase() ?? ''] ?? 'doc';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export default function FileManager() {
  const id = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef(false);
  const nextId = useRef(0);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState(initialItems);
  const [folder, setFolder] = useState(ROOT);
  const [view, setView] = useState<'list' | 'grid'>('list');
  const [sort, setSort] = useState<{ key: SortKey, direction: 'ascending' | 'descending' }>({ key: 'name', direction: 'ascending' });
  const [selected, setSelected] = useState<string[]>([]);
  const [naming, setNaming] = useState<{ mode: 'create' | 'rename', item?: Item } | null>(null);
  const [nameError, setNameError] = useState('');
  const [expanded, setExpanded] = useState<string[]>([ROOT]);
  const [moveOpen, setMoveOpen] = useState(false);
  const [moveExpanded, setMoveExpanded] = useState<string[]>([ROOT]);
  const [destination, setDestination] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [linkShared, setLinkShared] = useState<Record<string, boolean>>({ roadmap: true });
  const [copied, setCopied] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!pendingFocus.current) return;

    pendingFocus.current = false;
    headingRef.current?.focus();
  });

  const sizeOf = (item: Item): number => {
    if (item.kind !== 'folder') return item.size;

    return items.filter((child) => child.parent === item.id).reduce((total, child) => total + sizeOf(child), 0);
  };

  const pathTo = (target: string): Item[] => {
    const item = items.find((entry) => entry.id === target);
    if (!item) return [];

    return [...pathTo(item.parent), item];
  };

  const descendants = (target: string): string[] => items
    .filter((item) => item.parent === target)
    .flatMap((item) => [item.id, ...descendants(item.id)]);

  const path = pathTo(folder);
  const title = path.at(-1)?.name ?? 'My files';
  const used = BACKUPS + items.reduce((total, item) => total + item.size, 0);

  const compare = (first: Item, second: Item) => {
    if (first.kind === 'folder' && second.kind !== 'folder') return -1;
    if (first.kind !== 'folder' && second.kind === 'folder') return 1;

    let result = first.name.localeCompare(second.name, 'en', { numeric: true });
    if (sort.key === 'modified') result = first.modified - second.modified;
    if (sort.key === 'size') result = sizeOf(first) - sizeOf(second);

    return sort.direction === 'ascending' ? result : -result;
  };

  const visible = items.filter((item) => item.parent === folder).sort(compare);
  const visibleIds = visible.map((item) => item.id);
  const chosen = selected.filter((item) => visibleIds.includes(item));
  const allSelected = visible.length > 0 && chosen.length === visible.length;
  const someSelected = chosen.length > 0 && !allSelected;
  const chosenItems = visible.filter((item) => chosen.includes(item.id));
  const blocked = [...chosen, ...chosen.flatMap(descendants), folder];
  const folders = [
    { id: ROOT, label: 'My files' },
    ...items
      .filter((item) => item.kind === 'folder')
      .map((item) => ({ id: item.id, label: pathTo(item.id).map((entry) => entry.name).join(' / ') })),
  ].filter((entry) => !blocked.includes(entry.id));

  const breakdown = (['doc', 'sheet', 'pdf', 'image', 'video', 'archive'] as Kind[])
    .map((kind) => ({ kind, size: items.filter((item) => item.kind === kind).reduce((total, item) => total + item.size, 0) }))
    .filter((entry) => entry.size > 0);

  const ancestorsOf = (target: string) => [ROOT, ...pathTo(target).slice(0, -1).map((entry) => entry.id)];

  const openFolder = (target: string, moveFocus = true) => {
    setFolder(target);
    setSelected([]);
    setExpanded((current) => [...current, ...ancestorsOf(target).filter((entry) => !current.includes(entry))]);
    pendingFocus.current = moveFocus;
  };

  const toggle = (target: string) => {
    if (chosen.includes(target)) {
      setSelected(chosen.filter((item) => item !== target));
      return;
    }

    setSelected([...chosen, target]);
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelected([]);
      return;
    }

    setSelected(visibleIds);
  };

  const sortBy = (key: SortKey) => {
    if (sort.key === key) {
      setSort({ key, direction: sort.direction === 'ascending' ? 'descending' : 'ascending' });
      return;
    }

    setSort({ key, direction: key === 'name' ? 'ascending' : 'descending' });
  };

  const upload = (files: readonly File[]) => {
    if (files.length === 0) return;

    if (uploadRef.current) {
      uploadRef.current.value = '';
      uploadRef.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const added = files.map((file): Item => ({
      id: `upload-${nextId.current++}`,
      name: file.name,
      kind: kindOf(file.name),
      parent: folder,
      owner: ME,
      modified: NOW + nextId.current * 1000,
      size: file.size,
    }));

    setItems((current) => [...current, ...added]);
    setNotice(files.length === 1 ? `${files[0].name} uploaded.` : `${files.length} files uploaded.`);
  };

  const openNaming = (mode: 'create' | 'rename', item?: Item) => {
    setNameError('');
    setNaming({ mode, item });
  };

  const submitName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!naming) return;

    const form = event.currentTarget;
    const name = String(new FormData(form).get('name')).trim();
    const taken = items.some((item) => item.parent === folder && item.id !== naming.item?.id && item.name.toLowerCase() === name.toLowerCase());
    let error = '';

    if (name === '') error = 'Enter a name.';
    if (name.includes('/')) error = 'Names can’t contain a slash (/).';
    if (error === '' && taken) error = `There’s already an item called “${name}” here.`;

    setNameError(error);

    if (error !== '') {
      const input = form.elements.namedItem('name');
      if (input instanceof HTMLElement) input.focus();
      return;
    }

    if (naming.mode === 'rename' && naming.item) {
      const target = naming.item;
      setItems((current) => current.map((item) => item.id === target.id ? { ...item, name, kind: item.kind === 'folder' ? 'folder' : kindOf(name), modified: NOW } : item));
      setNotice(`Renamed to ${name}.`);
    }

    if (naming.mode === 'create') {
      setItems((current) => [...current, { id: `folder-${nextId.current++}`, name, kind: 'folder', parent: folder, owner: ME, modified: NOW, size: 0 }]);
      setNotice(`Folder ${name} created.`);
    }

    setNaming(null);
  };

  const openMove = () => {
    setDestination(null);
    setMoveExpanded(folder === ROOT ? [ROOT] : [...ancestorsOf(folder), folder]);
    setMoveOpen(true);
  };

  const moveSelected = () => {
    if (destination === null) return;

    const label = folders.find((entry) => entry.id === destination)?.label ?? 'My files';

    setItems((current) => current.map((item) => chosen.includes(item.id) ? { ...item, parent: destination } : item));
    setSelected([]);
    setNotice(`${plural(chosen.length, 'item')} moved to ${label}.`);
  };

  const deleteSelected = () => {
    const removed = [...chosen, ...chosen.flatMap(descendants)];

    setItems((current) => current.filter((item) => !removed.includes(item.id)));
    setSelected([]);
    setNotice(`${plural(chosen.length, 'item')} moved to Trash.`);
  };

  const focusHeading = () => {
    if (chosen.length > 0) return;

    headingRef.current?.focus();
  };

  const download = () => {
    setNotice(chosen.length === 1 ? `Downloading ${chosenItems[0].name}.` : `Preparing a zip of ${plural(chosen.length, 'item')}.`);
  };

  const copyLink = (item: Item) => {
    navigator.clipboard?.writeText(`https://files.northwind.example/f/${item.id}`).catch(() => {});
    setCopied(item.id);
  };

  const sortIcon = (key: SortKey) => {
    if (sort.key !== key) return <ArrowUpDownIcon />;

    return sort.direction === 'ascending' ? <ArrowUpIcon /> : <ArrowDownIcon />;
  };

  const sortHeading = (key: SortKey, label: string, align: 'start' | 'end', className?: string) => (
    <TableHeading scope='col' className={className} aria-sort={sort.key === key ? sort.direction : undefined} style={{ textAlign: align }}>
      <Button size='sm' type='button' {...quiet} className='fm-sort' data-active={(sort.key === key) || undefined} onClick={() => sortBy(key)}>
        {label}
        <Icon size='xs' aria-hidden='true' className='fm-sort-icon'>{sortIcon(key)}</Icon>
      </Button>
    </TableHeading>
  );

  const selectBox = (item: Item) => (
    <Checkbox size='sm'>
      <CheckboxInput aria-label={`Select ${item.name}`} checked={chosen.includes(item.id)} onChange={() => toggle(item.id)} />
      <CheckboxIndicator>
        <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
      </CheckboxIndicator>
    </Checkbox>
  );

  const typeIcon = (item: Item, size: 'sm' | 'lg') => (
    <Icon size={size} aria-hidden='true' style={{ flexShrink: 0, color: kinds[item.kind].color }}>{kinds[item.kind].icon}</Icon>
  );

  const itemName = (item: Item) => {
    if (item.kind !== 'folder') return <Text textStyle='label-lg' className='fm-name'>{item.name}</Text>;

    return (
      <Link
        href={`?folder=${item.id}`}
        className='fm-name'
        style={{ fontWeight: 500 }}
        onClick={(event) => {
          event.preventDefault();
          openFolder(item.id);
        }}
      >
        {item.name}
      </Link>
    );
  };

  const owner = (item: Item) => (
    <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
      <Avatar size='sm' aria-hidden='true'>
        <AvatarFallback>{people[item.owner].initials}</AvatarFallback>
      </Avatar>
      <Text textStyle='body-sm' style={nowrap}>{item.owner === ME ? 'You' : people[item.owner].name}</Text>
    </span>
  );

  const itemActions = (item: Item) => (
    <span style={{ display: 'inline-flex', gap: 'var(--spacing-1)' }}>
      <Popover placement='bottom-end' onChangeOpen={(open) => open && setCopied('')}>
        <PopoverTrigger asChild>
          <Button square size='sm' type='button' {...quiet} aria-label={`Share ${item.name}`}>
            <Icon size='sm'><Share2Icon /></Icon>
          </Button>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-labelledby={`${id}-${item.id}-share`} style={{ width: 'min(340px, calc(100vw - 32px))', padding: 'var(--spacing-8)', boxSizing: 'border-box', textAlign: 'start' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-8)' }}>
            <Heading id={`${id}-${item.id}-share`} as='h2' textStyle='title-sm' style={{ overflowWrap: 'anywhere' }}>{`Share “${item.name}”`}</Heading>
            <ul aria-label='People with access' style={{ display: 'grid', gap: 'var(--spacing-6)', margin: 0, padding: 0, listStyle: 'none' }}>
              {Object.keys(people).map((person) => (
                <li key={person} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-5)' }}>
                  <Avatar size='sm' aria-hidden='true'>
                    <AvatarFallback>{people[person].initials}</AvatarFallback>
                  </Avatar>
                  <Text textStyle='body' style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{person === ME ? `${people[person].name} (you)` : people[person].name}</Text>
                  <Text textStyle='body-sm' style={{ ...nowrap, color: 'var(--label-secondary)' }}>
                    {person === item.owner ? 'Owner' : person === 'lena' ? 'Can view' : 'Can edit'}
                  </Text>
                </li>
              ))}
            </ul>
            <Separator />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
              <div style={{ display: 'grid', gap: 'var(--spacing-1)', minWidth: 0 }}>
                <Label htmlFor={`${id}-${item.id}-link`}>Anyone with the link</Label>
                <Text id={`${id}-${item.id}-link-hint`} textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
                  {linkShared[item.id] ? 'Anyone with the link can view.' : 'Only people above can open it.'}
                </Text>
              </div>
              <Switch style={{ flexShrink: 0 }}>
                <SwitchInput
                  id={`${id}-${item.id}-link`}
                  checked={linkShared[item.id] ?? false}
                  aria-describedby={`${id}-${item.id}-link-hint`}
                  onChange={(event) => setLinkShared({ ...linkShared, [item.id]: event.currentTarget.checked })}
                />
                <SwitchIndicator />
              </Switch>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--spacing-6)' }}>
              <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>{copied === item.id ? 'Link copied' : ''}</Text>
              <Button size='sm' type='button' {...ghost} style={{ gap: 'var(--spacing-2)' }} onClick={() => copyLink(item)}>
                <Icon size='xs' aria-hidden='true'><CopyIcon /></Icon>
                Copy link
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      <Button square size='sm' type='button' {...quiet} aria-label={`Rename ${item.name}`} onClick={() => openNaming('rename', item)}>
        <Icon size='sm'><PencilIcon /></Icon>
      </Button>
    </span>
  );

  const childFolders = (parent: string) => items
    .filter((item) => item.kind === 'folder' && item.parent === parent)
    .sort((first, second) => first.name.localeCompare(second.name, 'en', { numeric: true }));

  const folderItem = (entry: { id: string, name: string }, disabled: readonly string[]): ReactNode => {
    const children = childFolders(entry.id);

    return (
      <TreeItem key={entry.id} value={entry.id} disabled={disabled.includes(entry.id)}>
        <TreeItemLabel>
          {children.length > 0 && (
            <TreeItemTrigger>
              <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
            </TreeItemTrigger>
          )}
          <Icon size='sm' aria-hidden='true' style={{ flexShrink: 0, color: kinds.folder.color }}><FolderIcon /></Icon>
          <span className='fm-name' title={entry.name}>{entry.name}</span>
        </TreeItemLabel>
        {children.length > 0 && <TreeGroup>{children.map((child) => folderItem(child, disabled))}</TreeGroup>}
      </TreeItem>
    );
  };

  const myFiles = { id: ROOT, name: 'My files' };

  const empty = (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--spacing-3)', padding: 'var(--spacing-24) var(--spacing-8)', textAlign: 'center' }}>
      <Icon size='lg' aria-hidden='true' style={{ color: 'var(--label-tertiary)' }}><FolderIcon /></Icon>
      <Text textStyle='label-lg'>This folder is empty</Text>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Upload files or create a folder to get started.</Text>
    </div>
  );

  return (
    <div className='fm-root' style={{ width: '100%', maxWidth: 1120, marginInline: 'auto' }}>
      <div className='fm-layout'>
        <div className='fm-nav'>
          <Tree
            aria-label='Folders'
            size='sm'
            value={folder}
            onChangeValue={(value) => {
              if (value === null) return;
              openFolder(value, false);
            }}
            expanded={expanded}
            onChangeExpanded={setExpanded}
          >
            {folderItem(myFiles, [])}
          </Tree>
        </div>

        <FileTarget multiple onAcceptFiles={upload} asChild>
          <section className='fm-main' aria-labelledby={`${id}-title`}>
            <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
              <nav aria-label='Breadcrumb'>
                <ol className='fm-crumbs'>
                  {[{ id: ROOT, name: 'My files' }, ...path].map((entry, index, all) => (
                    <li key={entry.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', minWidth: 0 }}>
                      {index > 0 && <Icon size='xs' aria-hidden='true' className='fm-mirror' style={{ flexShrink: 0, color: 'var(--label-tertiary)' }}><ChevronRightIcon /></Icon>}
                      {index === all.length - 1
                        ? <Text textStyle='body-sm' aria-current='page' style={{ ...nowrap, color: 'var(--label-secondary)' }}>{entry.name}</Text>
                        : (
                            <Link
                              href={`?folder=${entry.id}`}
                              style={{ ...nowrap, fontSize: 'var(--font-size-2)' }}
                              onClick={(event) => {
                                event.preventDefault();
                                openFolder(entry.id);
                              }}
                            >
                              {entry.name}
                            </Link>
                          )}
                    </li>
                  ))}
                </ol>
              </nav>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-6) var(--spacing-8)' }}>
                <Heading ref={headingRef} tabIndex={-1} id={`${id}-title`} as='h1' textStyle='heading-sm' style={{ outline: 'none', overflowWrap: 'anywhere' }}>{title}</Heading>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-4)' }}>
                  <Button size='sm' type='button' {...ghost} style={{ gap: 'var(--spacing-2)' }} onClick={() => openNaming('create')}>
                    <Icon size='xs' aria-hidden='true'><FolderPlusIcon /></Icon>
                    New folder
                  </Button>
                  <FileField multiple onChangeFiles={upload}>
                    <FileFieldTrigger size='sm' style={{ gap: 'var(--spacing-2)' }}>
                      <FileFieldInput ref={uploadRef} />
                      <Icon size='xs' aria-hidden='true'><UploadIcon /></Icon>
                      Upload
                    </FileFieldTrigger>
                  </FileField>
                  <SegmentedControl size='sm' name={`${id}-view`} aria-label='View' value={view} onChangeValue={(value) => setView(value === 'grid' ? 'grid' : 'list')}>
                    <SegmentedControlItem value='list'>
                      <SegmentedControlItemInput aria-label='List view' />
                      <Icon size='xs'><ListIcon /></Icon>
                    </SegmentedControlItem>
                    <SegmentedControlItem value='grid'>
                      <SegmentedControlItemInput aria-label='Grid view' />
                      <Icon size='xs'><LayoutGridIcon /></Icon>
                    </SegmentedControlItem>
                    <SegmentedControlIndicator />
                  </SegmentedControl>
                </div>
              </div>
            </div>
  
            <div className='fm-bar' data-active={(chosen.length > 0) || undefined}>
              {chosen.length === 0 && (
                <Text textStyle='body-sm' style={{ ...tabular, color: 'var(--label-secondary)' }}>
                  {`${plural(visible.length, 'item')} · ${formatSize(visible.reduce((total, item) => total + sizeOf(item), 0))}`}
                </Text>
              )}
              {chosen.length > 0 && (
                <>
                  <Button square size='sm' type='button' {...quiet} aria-label='Clear selection' onClick={() => setSelected([])}>
                    <Icon size='sm'><XIcon /></Icon>
                  </Button>
                  <Text textStyle='label' style={{ fontWeight: 600, ...tabular }}>{`${chosen.length} selected`}</Text>
                  <div role='toolbar' aria-label='Selected items' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-2)', marginInlineStart: 'auto' }}>
                    <Button size='sm' type='button' {...quiet} style={{ gap: 'var(--spacing-2)' }} onClick={download}>
                      <Icon size='xs' aria-hidden='true'><DownloadIcon /></Icon>
                      Download
                    </Button>
                    <Button size='sm' type='button' {...quiet} style={{ gap: 'var(--spacing-2)' }} disabled={folders.length === 0} onClick={openMove}>
                      <Icon size='xs' aria-hidden='true'><FolderInputIcon /></Icon>
                      Move
                    </Button>
                    <Button size='sm' type='button' {...quiet} className='fm-danger' style={{ gap: 'var(--spacing-2)' }} onClick={() => setDeleteOpen(true)}>
                      <Icon size='xs' aria-hidden='true'><Trash2Icon /></Icon>
                      Delete
                    </Button>
                  </div>
                </>
              )}
            </div>
  
            {view === 'list' && (
              <div
                role='region'
                aria-label={`Files in ${title}`}
                tabIndex={0}
                style={{ minWidth: 0, overflowX: 'auto', border: '1px solid var(--separator-opaque)', borderRadius: 'var(--radius-4)', background: 'var(--surface-primary)' }}
              >
                <Table style={{ width: '100%', borderStyle: 'hidden' }}>
                  <TableHead>
                    <TableRow>
                      <TableHeading scope='col' style={{ width: 32 }}>
                        <Checkbox size='sm'>
                          <CheckboxInput aria-label='Select all items' checked={allSelected} indeterminate={someSelected} disabled={visible.length === 0} onChange={toggleAll} />
                          <CheckboxIndicator>
                            <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
                            <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
                          </CheckboxIndicator>
                        </Checkbox>
                      </TableHeading>
                      {sortHeading('name', 'Name', 'start')}
                      <TableHeading scope='col' className='fm-owner'>Owner</TableHeading>
                      {sortHeading('modified', 'Modified', 'start', 'fm-modified')}
                      {sortHeading('size', 'Size', 'end', 'fm-size')}
                      <TableHeading scope='col' style={{ textAlign: 'end' }}><VisuallyHidden>Actions</VisuallyHidden></TableHeading>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visible.map((item) => (
                      <TableRow key={item.id} data-selected={chosen.includes(item.id) || undefined} className='fm-row'>
                        <TableData>{selectBox(item)}</TableData>
                        <TableData style={{ width: '100%', maxWidth: 0 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-5)', minWidth: 0 }}>
                            {typeIcon(item, 'sm')}
                            <span style={{ display: 'grid', minWidth: 0 }}>
                              {itemName(item)}
                              <Text textStyle='body-sm' className='fm-meta' style={{ ...tabular, color: 'var(--label-secondary)' }}>{`${formatSize(sizeOf(item))} · ${formatModified(item.modified)}`}</Text>
                            </span>
                          </span>
                        </TableData>
                        <TableData className='fm-owner'>{owner(item)}</TableData>
                        <TableData className='fm-modified' style={{ ...tabular, color: 'var(--label-secondary)' }}>{formatModified(item.modified)}</TableData>
                        <TableData className='fm-size' style={{ textAlign: 'end', ...tabular, color: 'var(--label-secondary)' }}>{formatSize(sizeOf(item))}</TableData>
                        <TableData style={{ textAlign: 'end' }}>{itemActions(item)}</TableData>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {visible.length === 0 && empty}
              </div>
            )}
  
            {view === 'grid' && visible.length === 0 && <Card>{empty}</Card>}
            {view === 'grid' && visible.length > 0 && (
              <ul aria-label={`Files in ${title}`} className='fm-grid'>
                {visible.map((item) => (
                  <li key={item.id} className='fm-tile' data-selected={chosen.includes(item.id) || undefined}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
                      {selectBox(item)}
                      {itemActions(item)}
                    </div>
                    <span className='fm-preview' style={{ color: kinds[item.kind].color }}>{typeIcon(item, 'lg')}</span>
                    <span style={{ display: 'grid', gap: 'var(--spacing-1)', minWidth: 0 }}>
                      {itemName(item)}
                      <Text textStyle='body-sm' style={{ ...tabular, color: 'var(--label-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {`${formatSize(sizeOf(item))} · ${formatModified(item.modified)}`}
                      </Text>
                    </span>
                  </li>
                ))}
              </ul>
            )}
  
            <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)', minBlockSize: 'var(--text-body-sm-line-height)' }}>{notice}</Text>
          <div className='fm-drop-hint' aria-hidden='true'>
            <Icon size='lg'><UploadIcon /></Icon>
            {`Drop files to upload them to ${title}`}
          </div>
          </section>
        </FileTarget>

        <aside aria-labelledby={`${id}-storage`} className='fm-aside'>
          <Card style={{ gap: 'var(--spacing-8)' }}>
            <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
              <Heading id={`${id}-storage`} as='h2' textStyle='title-sm'>Storage</Heading>
              <Meter value={used} max={QUOTA} high={QUOTA * 0.9} aria-valuetext={`${formatSize(used)} of ${formatSize(QUOTA)} used`} aria-labelledby={`${id}-storage`}>
                <MeterTrack />
              </Meter>
              <Text textStyle='body-sm' style={{ ...tabular, color: 'var(--label-secondary)' }}>{`${formatSize(used)} of ${formatSize(QUOTA)} used`}</Text>
            </div>
            <ul style={{ display: 'grid', gap: 'var(--spacing-5)', margin: 0, padding: 0, listStyle: 'none' }}>
              {breakdown.map((entry) => (
                <li key={entry.kind} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
                  <Icon size='sm' aria-hidden='true' style={{ flexShrink: 0, color: kinds[entry.kind].color }}>{kinds[entry.kind].icon}</Icon>
                  <Text textStyle='body-sm' style={{ flex: 1 }}>{kinds[entry.kind].label === 'PDF' ? 'PDFs' : `${kinds[entry.kind].label}s`}</Text>
                  <Text textStyle='body-sm' style={{ ...tabular, color: 'var(--label-secondary)' }}>{formatSize(entry.size)}</Text>
                </li>
              ))}
              <li style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
                <Icon size='sm' aria-hidden='true' style={{ flexShrink: 0, color: 'var(--label-tertiary)' }}><FileArchiveIcon /></Icon>
                <Text textStyle='body-sm' style={{ flex: 1 }}>Device backups</Text>
                <Text textStyle='body-sm' style={{ ...tabular, color: 'var(--label-secondary)' }}>{formatSize(BACKUPS)}</Text>
              </li>
            </ul>
          </Card>
        </aside>
      </div>

      <Dialog open={naming !== null} onChangeOpen={(open) => !open && setNaming(null)}>
        <DialogContent aria-labelledby={`${id}-name-title`} style={{ width: 'min(420px, 100%)', boxSizing: 'border-box' }}>
          <div style={dialogHeader}>
            <Heading id={`${id}-name-title`} as='h2' textStyle='title'>{naming?.mode === 'rename' ? 'Rename' : 'New folder'}</Heading>
            <DialogClose asChild>
              <Button square size='sm' aria-label='Close' {...ghost} style={closeButton}>
                <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
              </Button>
            </DialogClose>
          </div>
          {naming && (
            <form noValidate onSubmit={submitName} style={{ display: 'grid', gap: 'var(--spacing-12)', marginBlockStart: 'var(--spacing-10)' }}>
              <div style={field}>
                <Label htmlFor={`${id}-name`}>Name</Label>
                <TextField>
                  <TextFieldInput
                    id={`${id}-name`}
                    name='name'
                    autoComplete='off'
                    autoFocus
                    defaultValue={naming.item?.name ?? 'Untitled folder'}
                    aria-invalid={nameError !== ''}
                    aria-describedby={nameError === '' ? undefined : `${id}-name-error`}
                    onFocus={(event) => {
                      const dot = event.currentTarget.value.lastIndexOf('.');
                      event.currentTarget.setSelectionRange(0, dot > 0 && naming.item?.kind !== 'folder' ? dot : event.currentTarget.value.length);
                    }}
                    onChange={() => setNameError('')}
                  />
                </TextField>
                {nameError !== '' && <HelperText id={`${id}-name-error`} invalid>{nameError}</HelperText>}
              </div>
              <div style={actions}>
                <DialogClose asChild>
                  <Button size='sm' type='button' {...ghost}>Cancel</Button>
                </DialogClose>
                <Button size='sm' type='submit'>{naming.mode === 'rename' ? 'Rename' : 'Create folder'}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={moveOpen} onChangeOpen={setMoveOpen}>
        <DialogContent onClose={focusHeading} aria-labelledby={`${id}-move-title`} style={{ width: 'min(420px, 100%)', boxSizing: 'border-box' }}>
          <div style={dialogHeader}>
            <Heading id={`${id}-move-title`} as='h2' textStyle='title'>{`Move ${plural(chosen.length, 'item')}`}</Heading>
            <DialogClose asChild>
              <Button square size='sm' aria-label='Close' {...ghost} style={closeButton}>
                <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
              </Button>
            </DialogClose>
          </div>
          <form method='dialog' onSubmit={moveSelected} style={{ display: 'grid', gap: 'var(--spacing-12)', marginBlockStart: 'var(--spacing-10)' }}>
            <div style={field}>
              <Text id={`${id}-destination`} textStyle='label'>Destination</Text>
              <div className='fm-destinations'>
                <Tree
                  aria-labelledby={`${id}-destination`}
                  size='sm'
                  value={destination}
                  onChangeValue={setDestination}
                  expanded={moveExpanded}
                  onChangeExpanded={setMoveExpanded}
                >
                  {folderItem(myFiles, blocked)}
                </Tree>
              </div>
            </div>
            <div style={actions}>
              <DialogClose asChild>
                <Button size='sm' type='button' {...ghost}>Cancel</Button>
              </DialogClose>
              <Button size='sm' type='submit' disabled={destination === null}>Move here</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onChangeOpen={setDeleteOpen}>
        <DialogContent onClose={focusHeading} aria-labelledby={`${id}-delete-title`} aria-describedby={`${id}-delete-description`} style={{ width: 'min(420px, 100%)', boxSizing: 'border-box' }}>
          <div style={dialogHeader}>
            <Heading id={`${id}-delete-title`} as='h2' textStyle='title' style={{ overflowWrap: 'anywhere' }}>
              {chosenItems.length === 1 ? `Delete “${chosenItems[0].name}”?` : `Delete ${plural(chosen.length, 'item')}?`}
            </Heading>
            <DialogClose asChild>
              <Button square size='sm' aria-label='Close' {...ghost} style={closeButton}>
                <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
              </Button>
            </DialogClose>
          </div>
          <Text id={`${id}-delete-description`} textStyle='body' style={{ display: 'block', marginBlockStart: 'var(--spacing-4)', color: 'var(--label-secondary)' }}>
            {chosenItems.some((item) => item.kind === 'folder')
              ? 'Folders go to Trash with everything inside. You can restore them for 30 days.'
              : 'Items go to Trash. You can restore them for 30 days.'}
          </Text>
          <form method='dialog' onSubmit={deleteSelected} style={{ ...actions, marginBlockStart: 'var(--spacing-12)' }}>
            <DialogClose asChild>
              <Button size='sm' type='button' {...ghost}>Cancel</Button>
            </DialogClose>
            <Button size='sm' type='submit' style={destructive}>Delete</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
