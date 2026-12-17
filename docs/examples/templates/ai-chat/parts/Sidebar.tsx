import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type Ref, type SyntheticEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Avatar,
  AvatarFallback,
  AvatarIcon,
  Button,
  ContextMenu,
  ContextMenuTrigger,
  Icon,
  Listbox,
  ListboxGroup,
  ListboxOption,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Separator,
  Skeleton,
  Text,
  TextField,
  TextFieldInput,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import {
  ChevronLeftIcon,
  ChevronsUpDownIcon,
  CircleAlertIcon,
  FolderIcon,
  LogOutIcon,
  MessageSquareIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SquarePenIcon,
  Trash2Icon,
  UserIcon,
} from '@vega-ui/icons';
import { dateLabel, daysAgo, formatCount, type Account, type Conversation, type Project } from '../data';
import { projectHue } from '../hues';
import type { Status } from '../useChat';
import { CloseButton, Hint } from './Controls';
import { ConversationActions, type ConversationAction } from './ConversationActions';
import { HistorySkeleton } from './Skeletons';

const formatMonth = new Intl.DateTimeFormat('en-US', { month: 'long' });

const groupLabel = (date: Date) => {
  const days = daysAgo(date);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return 'Previous 7 days';
  if (days < 30) return 'Previous 30 days';
  if (date.getFullYear() === new Date().getFullYear()) return formatMonth.format(date);

  return String(date.getFullYear());
};

const groupConversations = (conversations: Conversation[]) => {
  const groups: { label: string, items: Conversation[] }[] = [];
  const sorted = [...conversations].sort((first, second) => second.updatedAt.getTime() - first.updatedAt.getTime());

  for (const conversation of sorted) {
    const label = groupLabel(conversation.updatedAt);
    const last = groups.at(-1);
    if (last?.label === label) {
      last.items.push(conversation);
      continue;
    }

    groups.push({ label, items: [conversation] });
  }

  return groups;
};

const useChatMenu = (conversations: Conversation[], fallbackId: string | null) => {
  const [targetId, setTargetId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const target = conversations.find((conversation) => conversation.id === (targetId ?? fallbackId));

  const pickTarget = (event: SyntheticEvent<HTMLElement>) => {
    const active = event.currentTarget.getAttribute('aria-activedescendant');
    const origin = event.target instanceof Element ? event.target : null;
    const row = origin?.closest<HTMLElement>('[data-conversation]') ?? (active ? document.getElementById(active) : null);
    setTargetId(row?.dataset.conversation ?? null);
  };

  return { target, marked: open ? target?.id : undefined, pickTarget, setOpen };
};

interface ChatMenuContentProps {
  target?: Conversation
  onAction: (action: ConversationAction, id: string) => void
}

function ChatMenuContent({ target, onAction }: ChatMenuContentProps) {
  return (
    <MenuContent aria-label={target ? target.title : 'Chat actions'}>
      {target && <ConversationActions conversation={target} onAction={(action) => onAction(action, target.id)} />}
    </MenuContent>
  );
}

interface PinsProps {
  conversations: Conversation[]
  activeId: string | null
  onSelect: (id: string) => void
  onAction: (action: ConversationAction, id: string) => void
}

function Pins({ conversations, activeId, onSelect, onAction }: PinsProps) {
  const menu = useChatMenu(conversations, null);

  return (
    <ContextMenu size='sm' onChangeOpen={menu.setOpen}>
      <ContextMenuTrigger asChild onContextMenu={menu.pickTarget} onPointerDown={menu.pickTarget}>
        <ul className='aiChatPins' aria-label='Pinned'>
          {conversations.map((conversation) => (
            <li key={conversation.id}>
              <button
                type='button'
                className='aiChatPin'
                data-conversation={conversation.id}
                data-menu-target={menu.marked === conversation.id || undefined}
                aria-current={conversation.id === activeId ? 'page' : undefined}
                onClick={() => onSelect(conversation.id)}
              >
                <span className='aiChatPinMark' aria-hidden='true'>{Array.from(conversation.title)[0] ?? ''}</span>
                <Text textStyle='caption' className='aiChatPinTitle' dir='auto'>{conversation.title}</Text>
              </button>
            </li>
          ))}
        </ul>
      </ContextMenuTrigger>
      <ChatMenuContent target={menu.target} onAction={onAction} />
    </ContextMenu>
  );
}

interface HistoryProps {
  status: Status
  conversations: Conversation[]
  activeId: string | null
  query: string
  onRetry: () => void
  onSelect: (id: string) => void
  onAction: (action: ConversationAction, id: string) => void
}

function History({ status, conversations, activeId, query, onRetry, onSelect, onAction }: HistoryProps) {
  const id = useId();
  const menu = useChatMenu(conversations, activeId);

  if (status === 'loading') return <HistorySkeleton />;

  if (status === 'error') {
    return (
      <Alert variant='error' textStyle='label' className='aiChatHistoryAlert'>
        <AlertIcon><CircleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Couldn’t load your chats</Text>
          <Text textStyle='body-sm'>Your history is safe. Check your connection and try again.</Text>
          <Button size='sm' variant='secondary' appearance='ghost' className='aiChatHistoryRetry' onClick={onRetry}>Retry</Button>
        </AlertContent>
      </Alert>
    );
  }

  if (conversations.length === 0 && query === '') {
    return (
      <div className='aiChatSidebarEmpty'>
        <span className='aiChatEmptyIcon' aria-hidden='true'><Icon><MessageSquareIcon /></Icon></span>
        <Text textStyle='label'>No chats yet</Text>
        <Text textStyle='body-sm' className='aiChatMuted'>Start a conversation and it will show up here.</Text>
      </div>
    );
  }

  const searching = query.trim() !== '';
  const filtered = conversations.filter((conversation) => conversation.title.toLowerCase().includes(query.trim().toLowerCase()));
  if (filtered.length === 0) {
    return (
      <div className='aiChatSidebarEmpty'>
        <Text textStyle='label'>No matches</Text>
        <Text textStyle='body-sm' className='aiChatMuted aiChatBreak'>{`No chats match “${query.trim()}”.`}</Text>
      </div>
    );
  }

  const listed = searching ? filtered : filtered.filter((conversation) => !conversation.pinned);
  if (listed.length === 0) return null;

  const reopen = (conversationId: string) => {
    if (conversationId === activeId) onSelect(conversationId);
  };

  return (
    <ContextMenu size='sm' onChangeOpen={menu.setOpen}>
      <ContextMenuTrigger asChild onContextMenu={menu.pickTarget} onPointerDown={menu.pickTarget}>
        <Listbox aria-label='Chats' size='sm' className='aiChatHistory' value={activeId} onChangeValue={(value) => value !== null && onSelect(value)}>
          {groupConversations(listed).map((group) => (
            <ListboxGroup key={group.label} aria-labelledby={`${id}-${group.label}`} className='aiChatHistoryGroup'>
              <Text id={`${id}-${group.label}`} textStyle='caption' className='aiChatGroupLabel'>{group.label}</Text>
              {group.items.map((conversation) => (
                <div key={conversation.id} className='aiChatSwipe'>
                  <ListboxOption
                    value={conversation.id}
                    label={conversation.title}
                    data-conversation={conversation.id}
                    data-menu-target={menu.marked === conversation.id || undefined}
                    className='aiChatHistoryOption'
                    onClick={() => reopen(conversation.id)}
                  >
                    <span className='aiChatRowText'>
                      <span className='aiChatRowTop'>
                        <span className='aiChatTruncate aiChatRowTitle' dir='auto'>{conversation.title}</span>
                        <Text textStyle='caption' className='aiChatRowDate aiChatNumber' dir='auto'>{dateLabel(conversation.updatedAt)}</Text>
                      </span>
                      <Text textStyle='body-sm' className='aiChatTruncate aiChatRowSnippet' dir='auto'>{conversation.snippet ?? 'No reply yet'}</Text>
                    </span>
                  </ListboxOption>
                  <span className='aiChatSwipeActions' aria-hidden='true'>
                    <button type='button' tabIndex={-1} className='aiChatSwipeAction' onClick={() => onAction('pin', conversation.id)}>
                      <Icon size='sm'><PinIcon /></Icon>
                      Pin
                    </button>
                    <button type='button' tabIndex={-1} className='aiChatSwipeAction' data-destructive='' onClick={() => onAction('delete', conversation.id)}>
                      <Icon size='sm'><Trash2Icon /></Icon>
                      Delete
                    </button>
                  </span>
                </div>
              ))}
            </ListboxGroup>
          ))}
        </Listbox>
      </ContextMenuTrigger>
      <ChatMenuContent target={menu.target} onAction={onAction} />
    </ContextMenu>
  );
}

interface ProjectsProps {
  projects: Project[]
  activeId: string | null
  ref?: Ref<HTMLElement>
  onOpen: (id: string) => void
  onCreate: () => void
}

function Projects({ projects, activeId, ref, onOpen, onCreate }: ProjectsProps) {
  const headingId = useId();

  return (
    <section ref={ref} className='aiChatProjects' aria-labelledby={headingId}>
      <div className='aiChatSectionHeader'>
        <Text id={headingId} textStyle='caption' className='aiChatGroupLabel'>Projects</Text>
        <Hint label='New project'>
          <Button square size='sm' variant='secondary' appearance='transparent' aria-label='New project' className='aiChatSectionAction' onClick={onCreate}>
            <Icon size='sm'><PlusIcon /></Icon>
          </Button>
        </Hint>
      </div>
      {projects.length === 0 && (
        <Text textStyle='body-sm' className='aiChatMuted aiChatProjectsEmpty'>Group related chats and files into a project.</Text>
      )}
      {projects.length > 0 && (
        <ul className='aiChatProjectList'>
          {projects.map((project) => (
            <li key={project.id}>
              <Button size='sm' variant='secondary' appearance='transparent' className='aiChatProject' aria-current={activeId === project.id ? 'page' : undefined} onClick={() => onOpen(project.id)}>
                <Icon size='sm' className='aiChatProjectFolder' data-hue={projectHue(project.id)}><FolderIcon /></Icon>
                <span className='aiChatTruncate' dir='auto'>{project.name}</span>
                <Text textStyle='caption' className='aiChatProjectCount aiChatNumber'>{formatCount.format(project.chats)}</Text>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

interface AccountMenuProps {
  account: Account | null
  status: Status
  collapsed: boolean
  onSettings: () => void
  onSignOut: () => void
}

const indexStyle = (index: number) => ({ '--index': index }) as CSSProperties;

function RailHint({ label, collapsed, children }: { label: string, collapsed: boolean, children: ReactElement }) {
  if (!collapsed) return children;

  return (
    <Tooltip placement='right'>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm' aria-hidden='true'>{label}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

function AccountMenu({ account, status, collapsed, onSettings, onSignOut }: AccountMenuProps) {
  if (status === 'loading') {
    return (
      <div className='aiChatAccountSkeleton' aria-hidden='true'>
        <Skeleton className='aiChatAvatarSkeleton'>
          <Avatar size='sm' variant='secondary'>
            <AvatarFallback>AM</AvatarFallback>
          </Avatar>
        </Skeleton>
        <Text textStyle='label' className='aiChatSidebarLabel' style={indexStyle(4)}><Skeleton>Alex Morgan</Skeleton></Text>
      </div>
    );
  }

  const name = account ? account.name : 'Account unavailable';

  return (
    <Menu placement='top-start' size='sm'>
      <RailHint label={name} collapsed={collapsed}>
        <MenuTrigger asChild>
          <Button size='sm' variant='secondary' appearance='transparent' className='aiChatAccount' disabled={!account}>
            <Avatar size='sm' variant='secondary' aria-hidden='true'>
              {account?.initials ? <AvatarFallback>{account.initials}</AvatarFallback> : <AvatarIcon><UserIcon /></AvatarIcon>}
            </Avatar>
            <span className='aiChatTruncate aiChatAccountName aiChatSidebarLabel' style={indexStyle(4)}>{name}</span>
            {account && <Text textStyle='caption' className='aiChatMuted aiChatSidebarLabel' style={indexStyle(4)}>{account.plan}</Text>}
            <Icon size='xs' className='aiChatMuted aiChatSidebarLabel' style={indexStyle(4)}><ChevronsUpDownIcon /></Icon>
          </Button>
        </MenuTrigger>
      </RailHint>
      <MenuContent className='aiChatAccountMenu'>
        <MenuItem onClick={onSettings}>
          <Icon size='sm' className='aiChatMuted'><SettingsIcon /></Icon>
          Settings
        </MenuItem>
        <Separator />
        <MenuItem onClick={onSignOut}>
          <Icon size='sm' className='aiChatMuted aiChatMirror'><LogOutIcon /></Icon>
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

interface SidebarContentProps {
  status: Status
  conversations: Conversation[]
  projects: Project[]
  account: Account | null
  activeId: string | null
  activeProjectId: string | null
  onRetry: () => void
  onSelect: (id: string) => void
  onNewChat: () => void
  onAction: (action: ConversationAction, id: string) => void
  onOpenProject: (id: string) => void
  onCreateProject: () => void
  onSettings: () => void
  onSignOut: () => void
}

interface SidebarProps extends SidebarContentProps {
  onHide: () => void
}

interface ListsProps extends SidebarContentProps {
  query: string
  projectsRef?: Ref<HTMLElement>
}

function Lists({ status, conversations, projects, activeId, activeProjectId, query, projectsRef, onRetry, onSelect, onAction, onOpenProject, onCreateProject }: ListsProps) {
  const visible = conversations.filter((conversation) => !conversation.temporary);
  const selectedId = activeProjectId === null ? activeId : null;
  const pinned = query.trim() === '' ? visible.filter((conversation) => conversation.pinned) : [];

  return (
    <>
      {status === 'ready' && pinned.length > 0 && <Pins conversations={pinned} activeId={selectedId} onSelect={onSelect} onAction={onAction} />}
      {status === 'ready' && <Projects ref={projectsRef} projects={projects} activeId={activeProjectId} onOpen={onOpenProject} onCreate={onCreateProject} />}
      <History status={status} conversations={visible} activeId={selectedId} query={query} onRetry={onRetry} onSelect={onSelect} onAction={onAction} />
    </>
  );
}

function ComposeButton({ onNewChat, className }: { onNewChat: () => void, className?: string }) {
  return (
    <Hint label='New chat' placement='bottom'>
      <Button square size='sm' variant='secondary' appearance='transparent' aria-label='New chat' className={className} onClick={onNewChat}>
        <Icon size='md'><SquarePenIcon /></Icon>
      </Button>
    </Hint>
  );
}

export function Sidebar(props: SidebarProps) {
  const { status, account, onNewChat, onSettings, onSignOut, onHide } = props;
  const [query, setQuery] = useState('');

  return (
    <div className='aiChatSidebarInner'>
      <div className='aiChatSidebarTop'>
        <div className='aiChatBrand'>
          <span className='aiChatLogo' aria-hidden='true' />
          <Text textStyle='label-lg'>Vega Chat</Text>
          <ComposeButton onNewChat={onNewChat} className='aiChatBrandAction' />
          <CloseButton label='Close chats' onClick={onHide} />
        </div>
        <TextField size='sm' className='aiChatSearch'>
          <Icon size='sm' aria-hidden='true' className='aiChatSearchIcon'><SearchIcon /></Icon>
          <TextFieldInput type='search' aria-label='Search chats' placeholder='Search chats' value={query} disabled={status !== 'ready'} onChange={(event) => setQuery(event.currentTarget.value)} />
        </TextField>
      </div>
      <div className='aiChatSidebarScroll'>
        <Lists {...props} query={query} />
      </div>
      <div className='aiChatSidebarFooter'>
        <AccountMenu account={account} status={status} collapsed={false} onSettings={onSettings} onSignOut={onSignOut} />
      </div>
    </div>
  );
}

type ExpandTarget = 'search' | 'projects';

interface FloatingSidebarProps extends SidebarContentProps {
  collapsed: boolean
  onToggle: () => void
}

export function FloatingSidebar(props: FloatingSidebarProps) {
  const { collapsed, status, conversations, projects, account, activeId, activeProjectId, onToggle, onNewChat, onSettings, onSignOut } = props;
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const projectsRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const expandTarget = useRef<ExpandTarget | null>(null);

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    const highlight = highlightRef.current;
    if (scroller === null || highlight === null) return;

    const row = scroller.querySelector<HTMLElement>('.aiChatHistoryOption[aria-selected="true"], .aiChatProject[aria-current="page"]');
    if (row === null) {
      delete highlight.dataset.shown;
      return;
    }

    const top = row.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    highlight.style.setProperty('--highlight-top', `${top}px`);
    highlight.style.setProperty('--highlight-height', `${row.offsetHeight}px`);
    highlight.dataset.shown = '';
    if (highlight.dataset.placed !== undefined) return;

    highlight.getBoundingClientRect();
    highlight.dataset.placed = '';
  }, [status, conversations, projects, activeId, activeProjectId, query]);

  useEffect(() => {
    const target = expandTarget.current;
    expandTarget.current = null;
    if (collapsed || target === null) return;

    if (target === 'search') {
      searchRef.current?.focus();
      return;
    }

    const section = projectsRef.current;
    const firstProject = section?.querySelector<HTMLElement>('.aiChatProject') ?? section?.querySelector<HTMLElement>('button');
    firstProject?.focus();
  }, [collapsed]);

  const expandTo = (target: ExpandTarget) => {
    expandTarget.current = target;
    onToggle();
  };

  return (
    <aside className='aiChatSidebar' aria-label='Chats' data-collapsed={collapsed || undefined}>
      <div className='aiChatSidebarHead'>
        <span className='aiChatLogo' aria-hidden='true' />
        <Text textStyle='label-lg' className='aiChatSidebarLabel' style={indexStyle(0)}>Vega Chat</Text>
        <div className='aiChatSidebarLabel aiChatSidebarCompose' style={indexStyle(0)} inert={collapsed}>
          <ComposeButton onNewChat={onNewChat} />
        </div>
        <Button
          square
          size='sm'
          variant='secondary'
          appearance='transparent'
          className='aiChatSidebarToggle'
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggle}
        >
          <Icon size='md' className='aiChatSidebarChevron'><ChevronLeftIcon /></Icon>
        </Button>
      </div>
      <div className='aiChatSidebarActions'>
        <div className='aiChatSidebarSearch'>
          <TextField size='md' className='aiChatSearch aiChatSidebarLabel' style={indexStyle(1)} inert={collapsed}>
            <Icon size='sm' aria-hidden='true' className='aiChatSearchIcon'><SearchIcon /></Icon>
            <TextFieldInput ref={searchRef} type='search' aria-label='Search chats' placeholder='Search chats' value={query} disabled={status !== 'ready'} onChange={(event) => setQuery(event.currentTarget.value)} />
          </TextField>
          <RailHint label='New chat' collapsed={collapsed}>
            <button type='button' className='aiChatSidebarRow aiChatSidebarRailButton' aria-label='New chat' inert={!collapsed} onClick={onNewChat}>
              <Icon size='lg'><SquarePenIcon /></Icon>
            </button>
          </RailHint>
        </div>
      </div>
      <div className='aiChatSidebarBody'>
        <div ref={scrollRef} className='aiChatSidebarScroll aiChatSidebarLabel' style={indexStyle(2)} inert={collapsed}>
          <span ref={highlightRef} className='aiChatSidebarHighlight' aria-hidden='true' />
          <Lists {...props} query={query} projectsRef={projectsRef} />
        </div>
        {status === 'ready' && (
          <div className='aiChatSidebarRail' inert={!collapsed}>
            <RailHint label='Search chats' collapsed={collapsed}>
              <button type='button' className='aiChatSidebarRow' aria-label='Search chats' onClick={() => expandTo('search')}>
                <Icon size='lg'><SearchIcon /></Icon>
              </button>
            </RailHint>
            <RailHint label='Projects' collapsed={collapsed}>
              <button type='button' className='aiChatSidebarRow' aria-label='Projects' onClick={() => expandTo('projects')}>
                <Icon size='lg'><FolderIcon /></Icon>
              </button>
            </RailHint>
          </div>
        )}
      </div>
      <div className='aiChatSidebarFooter'>
        <AccountMenu account={account} status={status} collapsed={collapsed} onSettings={onSettings} onSignOut={onSignOut} />
      </div>
    </aside>
  );
}
