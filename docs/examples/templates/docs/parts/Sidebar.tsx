import type { CSSProperties, ReactNode } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Avatar,
  AvatarFallback,
  Button,
  ButtonBase,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Icon,
  Kbd,
  KbdShortcut,
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  Separator,
  Skeleton,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CircleAlertIcon,
  PlusIcon,
  SearchIcon,
  SquarePenIcon,
  StarIcon,
  UserPlusIcon,
} from '@vega-ui/icons';
import { count, initials, pageTitle, type PageMeta, type WorkspaceData } from '../data';
import { CloseButton, PageGlyph, smallSquare } from './common';
import { PageTree } from './PageTree';
import { TrashPopover } from './TrashPopover';
import type { PageActions } from './types';

interface SidebarProps {
  load: 'loading' | 'error' | 'ready'
  data: WorkspaceData | null
  pages: PageMeta[]
  currentId: string
  expanded: string[]
  onChangeExpanded: (expanded: string[]) => void
  actions: PageActions
  container: HTMLElement | null
  compact: boolean
  workspaceId: string
  onChangeWorkspace: (id: string) => void
  onOpenFind: () => void
  onRetry: () => void
  onClose?: () => void
  onCollapse?: () => void
}

const skeletonRows = [
  { level: 0, width: '62%' },
  { level: 1, width: '48%' },
  { level: 1, width: '56%' },
  { level: 0, width: '70%' },
  { level: 0, width: '44%' },
  { level: 1, width: '60%' },
  { level: 2, width: '38%' },
  { level: 0, width: '52%' },
  { level: 0, width: '66%' },
];

function WorkspaceMenu({ data, workspaceId, onChangeWorkspace }: Pick<SidebarProps, 'data' | 'workspaceId' | 'onChangeWorkspace'>) {
  const current = data?.workspaces.find((item) => item.id === workspaceId);

  if (!data || !current) {
    return (
      <div className='docsWorkspace' aria-hidden='true'>
        <Skeleton asChild style={{ '--skeleton-radius': '50%' } as CSSProperties}>
          <Avatar size='sm'><AvatarFallback>O</AvatarFallback></Avatar>
        </Skeleton>
        <Text textStyle='label' className='docsWorkspaceName'><Skeleton>Workspace name</Skeleton></Text>
      </div>
    );
  }

  return (
    <Menu size='sm' placement='bottom-start'>
      <MenuTrigger asChild>
        <ButtonBase variant='secondary' appearance='transparent' className='docsWorkspace'>
          <Avatar size='sm' aria-hidden='true' className='docsWorkspaceAvatar'>
            <AvatarFallback>{initials(current.name).slice(0, 1)}</AvatarFallback>
          </Avatar>
          <span className='docsWorkspaceText'>
            <Text textStyle='label' className='docsEllipsis'>{current.name}</Text>
            <Text textStyle='caption' className='docsMuted docsEllipsis'>
              {current.members === 1 ? 'Only you' : `${count.format(current.members)} members`}
            </Text>
          </span>
          <Icon size='xs' className='docsMuted'><ChevronsUpDownIcon /></Icon>
        </ButtonBase>
      </MenuTrigger>
      <MenuContent className='docsWorkspaceMenu'>
        <MenuRadioGroup aria-label='Workspaces' value={workspaceId} onChangeValue={onChangeWorkspace}>
          {data.workspaces.map((workspace) => (
            <MenuRadioItem key={workspace.id} value={workspace.id} label={workspace.name}>
              <span className='docsEllipsis'>{workspace.name}</span>
              <MenuItemIndicator style={{ marginInlineStart: 'auto' }}><CheckIcon /></MenuItemIndicator>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
        <Separator />
        <MenuItem>
          <Icon size='sm' className='docsMuted'><UserPlusIcon /></Icon>
          Invite members
        </MenuItem>
        <MenuItem>
          <Icon size='sm' className='docsMuted'><PlusIcon /></Icon>
          New workspace
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

interface SectionProps {
  title: string
  action?: ReactNode
  children: ReactNode
}

function Section({ title, action, children }: SectionProps) {
  return (
    <Collapsible defaultOpen>
      <div className='docsSectionHead'>
        <CollapsibleTrigger asChild>
          <ButtonBase variant='secondary' appearance='transparent' className='docsSectionTrigger'>
            <Text textStyle='caption'>{title}</Text>
            <Icon width='1em' height='1em' className='docsSectionChevron'><ChevronRightIcon /></Icon>
          </ButtonBase>
        </CollapsibleTrigger>
        {action}
      </div>
      <CollapsibleContent className='docsSection'>{children}</CollapsibleContent>
    </Collapsible>
  );
}

function Favorites({ pages, currentId, actions }: Pick<SidebarProps, 'pages' | 'currentId' | 'actions'>) {
  const favorites = pages.filter((item) => item.favorite && item.trashedAt === null);

  if (favorites.length === 0) {
    return (
      <Text textStyle='caption' className='docsSidebarHint'>
        <Icon size='xs'><StarIcon /></Icon>
        Star a page to keep it here
      </Text>
    );
  }

  return (
    <ul className='docsLinkList'>
      {favorites.map((item) => (
        <li key={item.id}>
          <Button
            size='sm'
            variant='secondary'
            appearance={item.id === currentId ? 'ghost' : 'transparent'}
            aria-current={item.id === currentId ? 'page' : undefined}
            className='docsLink'
            onClick={() => actions.open(item.id)}
          >
            <PageGlyph icon={item.icon} />
            <span className='docsEllipsis'>{pageTitle(item)}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}

function TreeSkeleton() {
  return (
    <div className='docsTreeSkeleton' aria-hidden='true'>
      {skeletonRows.map((row, index) => (
        <div key={index} className='docsTreeSkeletonRow' style={{ paddingInlineStart: `calc(var(--spacing-12) + ${row.level} * var(--spacing-8))` }}>
          <Skeleton className='docsTreeSkeletonGlyph' />
          <Skeleton style={{ inlineSize: row.width }}>Page</Skeleton>
        </div>
      ))}
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  const { load, data, pages, currentId, expanded, onChangeExpanded, actions, container, compact, onOpenFind, onRetry, onClose, onCollapse } = props;
  const ready = load === 'ready';

  return (
    <nav className='docsSidebar' aria-label='Workspace' aria-busy={load === 'loading' || undefined}>
      <div className='docsSidebarTop'>
        <div className='docsSidebarRow'>
          <WorkspaceMenu data={data} workspaceId={props.workspaceId} onChangeWorkspace={props.onChangeWorkspace} />
          {ready && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button square size='sm' variant='secondary' appearance='transparent' aria-label='New page' onClick={() => actions.add(null)}>
                  <Icon><SquarePenIcon /></Icon>
                </Button>
              </TooltipTrigger>
              <TooltipContent><Text textStyle='body-sm'>New page</Text></TooltipContent>
            </Tooltip>
          )}
          {onCollapse && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button square size='sm' variant='secondary' appearance='transparent' className='docsSidebarToggle' aria-label='Hide sidebar' onClick={onCollapse}>
                  <Icon className='docsDirectional'><ChevronLeftIcon /></Icon>
                </Button>
              </TooltipTrigger>
              <TooltipContent><Text textStyle='body-sm'>Hide sidebar</Text></TooltipContent>
            </Tooltip>
          )}
          {onClose && <CloseButton onClick={onClose} />}
        </div>
        <Button size='sm' variant='secondary' appearance='ghost' className='docsSearch' disabled={!ready} aria-keyshortcuts='Meta+K' onClick={onOpenFind}>
          <Icon size='sm'><SearchIcon /></Icon>
          <span className='docsEllipsis'>Search</span>
          <KbdShortcut textStyle='caption' aria-hidden='true' className='docsSearchKeys'>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdShortcut>
        </Button>
      </div>
      <div className='docsSidebarScroll'>
        {load === 'loading' && <TreeSkeleton />}
        {load === 'error' && (
          <Alert variant='error' textStyle='body-sm' className='docsSidebarError'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text textStyle='label'>Couldn’t load pages</Text>
              <Text textStyle='body-sm'>Check your connection and try again.</Text>
              <Button size='sm' variant='secondary' appearance='ghost' onClick={onRetry} className='docsAlertAction'>Retry</Button>
            </AlertContent>
          </Alert>
        )}
        {ready && (
          <>
            <Section title='Favorites'>
              <Favorites pages={pages} currentId={currentId} actions={actions} />
            </Section>
            <Section
              title='Pages'
              action={(
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button square size='sm' variant='secondary' appearance='transparent' style={smallSquare} aria-label='Add a page' onClick={() => actions.add(null)}>
                      <Icon size='xs'><PlusIcon /></Icon>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><Text textStyle='body-sm'>Add a page</Text></TooltipContent>
                </Tooltip>
              )}
            >
              <PageTree pages={pages} currentId={currentId} expanded={expanded} onChangeExpanded={onChangeExpanded} actions={actions} container={container} compact={compact} />
            </Section>
          </>
        )}
      </div>
      {ready && (
        <div className='docsSidebarBottom'>
          <TrashPopover pages={pages} actions={actions} />
        </div>
      )}
    </nav>
  );
}
