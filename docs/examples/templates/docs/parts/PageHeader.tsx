import { Fragment, type MouseEvent, type ReactNode } from 'react';
import {
  AvatarFallback,
  AvatarImage,
  AvatarStack,
  AvatarStackItem,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Icon,
  Kbd,
  KbdShortcut,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuSubmenu,
  MenuSubmenuTrigger,
  MenuTrigger,
  Separator,
  Skeleton,
  Text,
  Toggle,
  Toolbar,
  ToolbarItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import {
  CheckIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CloudCheckIcon,
  EllipsisIcon,
  FileDownIcon,
  HistoryIcon,
  LinkIcon,
  LoaderCircleIcon,
  MoveHorizontalIcon,
  PanelLeftIcon,
  StarIcon,
  Trash2Icon,
} from '@vega-ui/icons';
import { ancestorsOf, count, initials, pageTitle, type PageMeta, type Person } from '../data';
import type { PageActions, Notify } from './types';

export type SaveState = 'saved' | 'saving' | 'failed';

interface PageHeaderProps {
  pageId: string
  pages: PageMeta[]
  people: Person[]
  viewers: string[]
  ready: boolean
  save: SaveState
  onRetrySave: () => void
  fullWidth: boolean
  onChangeFullWidth: (fullWidth: boolean) => void
  onShare: () => void
  onHistory: () => void
  onOpenNav: () => void
  actions: PageActions
  notify: Notify
}

const VISIBLE_VIEWERS = 3;

function Crumbs({ pages, pageId, actions }: Pick<PageHeaderProps, 'pages' | 'pageId' | 'actions'>) {
  const path = ancestorsOf(pages, pageId);

  if (path.length === 0) {
    return <Skeleton className='docsCrumbSkeleton'>Loading page path</Skeleton>;
  }

  const collapsed = path.length > 3;
  const hidden = collapsed ? path.slice(1, -2) : [];
  const shown = collapsed ? [path[0], ...path.slice(-2)] : path;

  const go = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    actions.open(id);
  };

  const separator = (
    <BreadcrumbSeparator>
      <Icon className='docsDirectional' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
    </BreadcrumbSeparator>
  );

  return (
    <Breadcrumb aria-label='Page path' className='docsCrumbs'>
      <BreadcrumbList>
        {shown.map((item, index) => {
          const current = item.id === pageId;

          return (
            <Fragment key={item.id}>
              {index > 0 && separator}
              {collapsed && index === 1 && (
                <>
                  <BreadcrumbItem>
                    <Menu size='sm'>
                      <MenuTrigger asChild>
                        <Button size='sm' variant='secondary' appearance='transparent' className='docsCrumbMore' aria-label={`${count.format(hidden.length)} more pages in the path`}>…</Button>
                      </MenuTrigger>
                      <MenuContent className='docsMenu'>
                        {hidden.map((ancestor) => (
                          <MenuItem key={ancestor.id} label={pageTitle(ancestor)} onClick={() => actions.open(ancestor.id)}>
                            <span className='docsEllipsis'>{pageTitle(ancestor)}</span>
                          </MenuItem>
                        ))}
                      </MenuContent>
                    </Menu>
                  </BreadcrumbItem>
                  {separator}
                </>
              )}
              <BreadcrumbItem className={current ? 'docsCrumbCurrent' : 'docsCrumbParent'}>
                <BreadcrumbLink href={`#${item.id}`} current={current} title={pageTitle(item)} onClick={go(item.id)}>
                  {pageTitle(item)}
                </BreadcrumbLink>
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function SaveStatus({ save, onRetry }: { save: SaveState, onRetry: () => void }) {
  return (
    <div role='status' className='docsSave'>
      {save === 'failed' && (
        <Button size='sm' variant='secondary' appearance='ghost' className='docsSaveFailed' onClick={onRetry}>
          <Icon size='xs'><CircleAlertIcon /></Icon>
          Couldn’t save — Retry
        </Button>
      )}
      {save === 'saving' && (
        <Text textStyle='caption' className='docsMuted docsSaveText'>
          <Icon size='xs' className='docsSpin'><LoaderCircleIcon /></Icon>
          <span className='docsSaveLabel'>Saving…</span>
        </Text>
      )}
      {save === 'saved' && (
        <Text textStyle='caption' className='docsMuted docsSaveText'>
          <Icon size='xs'><CloudCheckIcon /></Icon>
          <span className='docsSaveLabel'>Saved</span>
        </Text>
      )}
    </div>
  );
}

function Viewers({ people, viewers }: { people: Person[], viewers: string[] }) {
  const present = viewers.map((id) => people.find((person) => person.id === id)).filter((person) => person !== undefined);
  if (present.length === 0) return null;
  const shown = present.slice(0, VISIBLE_VIEWERS);
  const rest = present.length - shown.length;
  const names = present.map((person) => person.name);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <AvatarStack size='sm' role='group' tabIndex={0} aria-label={`Viewing now: ${names.join(', ')}`} className='docsViewers'>
          {shown.map((person) => (
            <AvatarStackItem key={person.id} aria-hidden='true'>
              {person.avatar && <AvatarImage src={person.avatar} alt='' />}
              <AvatarFallback>{initials(person.name)}</AvatarFallback>
            </AvatarStackItem>
          ))}
          {rest > 0 && (
            <AvatarStackItem variant='secondary' aria-hidden='true'>
              <AvatarFallback>+{rest > 99 ? '99' : rest}</AvatarFallback>
            </AvatarStackItem>
          )}
        </AvatarStack>
      </TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm' className='docsTooltipText'>
          {present.length === 1 ? `${names[0]} is viewing` : `${count.format(present.length)} people viewing: ${names.slice(0, 6).join(', ')}${present.length > 6 ? '…' : ''}`}
        </Text>
      </TooltipContent>
    </Tooltip>
  );
}

function Hint({ label, keys, children }: { label: string, keys?: string[], children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm' className='docsTooltipRow'>
          {label}
          {keys && (
            <KbdShortcut textStyle='caption' aria-hidden='true'>
              {keys.map((key) => <Kbd key={key}>{key}</Kbd>)}
            </KbdShortcut>
          )}
        </Text>
      </TooltipContent>
    </Tooltip>
  );
}

export function PageHeader(props: PageHeaderProps) {
  const { pageId, pages, actions, notify, ready } = props;
  const meta = pages.find((item) => item.id === pageId);
  const favorite = meta?.favorite ?? false;

  const copyLink = () => {
    navigator.clipboard.writeText(`https://orbitlabs.example/docs/${pageId}`).then(
      () => notify({ text: 'Link copied' }),
      () => notify({ text: 'Couldn’t copy the link' }),
    );
  };

  const exportAs = (format: string) => () => {
    notify({ text: `Exported “${pageTitle(meta)}” as ${format}` });
  };

  return (
    <header className='docsHeader'>
      <Button square size='sm' variant='secondary' appearance='transparent' className='docsNavButton' aria-label='Open navigation' onClick={props.onOpenNav}>
        <Icon><PanelLeftIcon /></Icon>
      </Button>
      <Crumbs pages={pages} pageId={pageId} actions={actions} />
      <div className='docsHeaderEnd'>
        {ready && <SaveStatus save={props.save} onRetry={props.onRetrySave} />}
        <Viewers people={props.people} viewers={props.viewers} />
        <Button size='sm' disabled={!ready} onClick={props.onShare}>Share</Button>
        <Toolbar aria-label='Page actions' className='docsHeaderTools'>
          <Hint label={favorite ? 'Remove from favorites' : 'Add to favorites'}>
            <ToolbarItem asChild>
              <Toggle
                square
                size='sm'
                aria-label='Favorite'
                className='docsStar'
                disabled={!meta}
                pressed={favorite}
                onChangePressed={() => actions.toggleFavorite(pageId)}
              >
                <Icon><StarIcon /></Icon>
              </Toggle>
            </ToolbarItem>
          </Hint>
          <Hint label='Version history'>
            <ToolbarItem asChild>
              <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Version history' className='docsHistoryButton' disabled={!ready} onClick={props.onHistory}>
                <Icon><HistoryIcon /></Icon>
              </Button>
            </ToolbarItem>
          </Hint>
          <Menu size='sm' placement='bottom-end'>
            <ToolbarItem asChild>
              <MenuTrigger asChild>
                <Button square size='sm' variant='secondary' appearance='transparent' aria-label='More actions' disabled={!ready}>
                  <Icon><EllipsisIcon /></Icon>
                </Button>
              </MenuTrigger>
            </ToolbarItem>
            <MenuContent className='docsMenu'>
              <MenuCheckboxItem checked={props.fullWidth} onChangeChecked={props.onChangeFullWidth}>
                <Icon size='sm' className='docsMuted'><MoveHorizontalIcon /></Icon>
                Full width
                <MenuItemIndicator className='docsMenuEnd'><CheckIcon /></MenuItemIndicator>
              </MenuCheckboxItem>
              <Separator />
              <MenuItem onClick={props.onHistory}>
                <Icon size='sm' className='docsMuted'><HistoryIcon /></Icon>
                Version history
              </MenuItem>
              <MenuItem onClick={copyLink}>
                <Icon size='sm' className='docsMuted'><LinkIcon /></Icon>
                Copy link
              </MenuItem>
              <MenuSubmenu>
                <MenuSubmenuTrigger>
                  <Icon size='sm' className='docsMuted'><FileDownIcon /></Icon>
                  Export
                  <Icon size='xs' className='docsMuted docsMenuEnd docsDirectional'><ChevronRightIcon /></Icon>
                </MenuSubmenuTrigger>
                <MenuContent className='docsMenu'>
                  <MenuItem onClick={exportAs('Markdown')}>Markdown</MenuItem>
                  <MenuItem onClick={exportAs('PDF')}>PDF</MenuItem>
                  <MenuItem onClick={exportAs('HTML')}>HTML</MenuItem>
                </MenuContent>
              </MenuSubmenu>
              <Separator />
              <MenuItem className='docsDanger' onClick={() => actions.trash(pageId)}>
                <Icon size='sm'><Trash2Icon /></Icon>
                Delete
              </MenuItem>
            </MenuContent>
          </Menu>
        </Toolbar>
      </div>
    </header>
  );
}

