import { Fragment, useId, useState } from 'react';
import {
  Avatar,
  AvatarFallback,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Heading,
  Icon,
  Kbd,
  KbdShortcut,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
  Spinner,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import {
  BellIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  KeyboardIcon,
  LogOutIcon,
  SearchIcon,
  ShieldCheckIcon,
  WalletIcon,
} from '@vega-ui/icons';
import { createNotifications } from '../data';
import { useConsole, type Route } from '../lib/context';
import { useClusters, useLive } from '../lib/store';
import { filterOf, typeLabels, typeOf } from '../lib/services';
import { useServiceNames } from '../lib/useServiceNames';
import { ago, clockTime, initialsOf } from '../format';
import { Dot } from './common';
import { ScopeSelect } from './ScopeSelect';
import { sectionOf } from './Navigation';

interface Crumb {
  label: string
  route?: Route
}

function useTrail(route: Route): Crumb[] {
  const names = useServiceNames();
  const section = sectionOf(route.page);
  const root: Crumb = { label: section.label, route: { page: section.id } };
  const name = route.serviceId === undefined ? '' : names(route.serviceId);

  if (route.page === 'new-service') return [root, { label: 'New' }];
  if (route.page === 'new-cluster') return [root, { label: 'New cluster' }];
  const filter = filterOf(route);
  if (route.page === 'services' && filter !== 'all') {
    const list: Crumb = { label: typeLabels[filter], route: { page: 'services', filter } };
    return route.serviceId ? [root, list, { label: name }] : [root, { label: typeLabels[filter] }];
  }
  if (route.page === 'service' && route.serviceId) {
    const type = typeOf(route.serviceId);
    return [root, { label: typeLabels[type], route: { page: 'services', filter: type } }, { label: name, route: { page: 'services', serviceId: route.serviceId } }, { label: 'Details' }];
  }
  if (route.page === 'incident') return [root, { label: route.incidentId ?? 'Incident' }];
  return [{ label: section.label }];
}

function Trail({ route }: { route: Route }) {
  const { navigate } = useConsole();
  const trail = useTrail(route);
  const parent = trail.length > 1 ? trail[trail.length - 2] : null;

  return (
    <div className='cloudConsoleTrail'>
      {parent && parent.route && (
        <Button size='sm' variant='primary' appearance='transparent' className='cloudConsoleBack' onClick={() => parent.route && navigate(parent.route)}>
          <Icon size='sm'><ChevronLeftIcon className='cloudConsoleDirectional' /></Icon>
          <span className='cloudConsoleTruncate'>{parent.label}</span>
        </Button>
      )}
      <Breadcrumb aria-label='Breadcrumb' size='sm' className='cloudConsoleBreadcrumb'>
        <BreadcrumbList>
          {trail.map((crumb, index) => {
            const last = index === trail.length - 1;
            return (
              <Fragment key={crumb.label}>
                <BreadcrumbItem className={last ? 'cloudConsoleCrumbCurrent' : 'cloudConsoleCrumbParent'}>
                  {last || crumb.route === undefined ? (
                    <BreadcrumbLink current asChild><span className='cloudConsoleTruncate'>{crumb.label}</span></BreadcrumbLink>
                  ) : (
                    <BreadcrumbLink asChild>
                      <button type='button' className='cloudConsoleCrumb' onClick={() => crumb.route && navigate(crumb.route)}>{crumb.label}</button>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!last && (
                  <BreadcrumbSeparator className='cloudConsoleCrumbParent'>
                    <Icon width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' className='cloudConsoleDirectional' /></Icon>
                  </BreadcrumbSeparator>
                )}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}

const connectionLabels = {
  connecting: 'Connecting',
  live: 'Live',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
};

export function ConnectionStatus() {
  const { connection, asOf } = useLive();
  const stamp = asOf === null ? '--:--:--' : clockTime.format(asOf);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type='button' className='cloudConsoleConnection' data-connection={connection} aria-label={`${connectionLabels[connection]}, data as of ${stamp}`}>
          {connection === 'reconnecting' || connection === 'connecting'
            ? <Spinner size={1} aria-hidden='true' className='cloudConsoleConnectionSpinner' />
            : <span className='cloudConsoleConnectionDot' aria-hidden='true' />}
          <Text textStyle='label-sm'>{connectionLabels[connection]}</Text>
          <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleMuted cloudConsoleConnectionTime'>{stamp}</Text>
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm'>{connection === 'live' ? 'Metrics stream every second' : `Data as of ${stamp}`}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

function Notifications() {
  const { api, navigate } = useConsole();
  const clusters = useClusters();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [readAt, setReadAt] = useState(0);
  const items = createNotifications(api.scenario, clusters);
  const unread = items.filter((item) => item.at > readAt && Date.now() - item.at < 6 * 3_600_000).length;

  const go = (route: Route) => {
    setOpen(false);
    navigate(route);
  };

  return (
    <Popover placement='bottom-end' open={open} onChangeOpen={setOpen}>
      <PopoverTrigger asChild>
        <Button square size='sm' variant='secondary' appearance='ghost' aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'} className='cloudConsoleBell'>
          <Icon size='sm'><BellIcon /></Icon>
          {unread > 0 && <span className='cloudConsoleBellBadge' aria-hidden='true'>{unread}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent role='dialog' aria-labelledby={titleId} className='cloudConsoleNotifications'>
        <div className='cloudConsoleNotificationsHeader'>
          <Heading id={titleId} as='h2' textStyle='label-lg'>Notifications</Heading>
          <Button size='sm' variant='primary' appearance='transparent' disabled={unread === 0} onClick={() => setReadAt(Date.now())}>Mark all read</Button>
        </div>
        {items.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleNotificationsEmpty'>You are all caught up. New incidents and finished operations show up here.</Text>}
        <ul className='cloudConsoleNotificationList'>
          {items.slice(0, 30).map((item) => (
            <li key={item.id}>
              <button type='button' className='cloudConsoleNotification' data-unread={(item.at > readAt && Date.now() - item.at < 6 * 3_600_000) || undefined} onClick={() => go(item.route)}>
                <Dot health={item.tone} />
                <span className='cloudConsoleStack cloudConsoleShrink'>
                  <Text textStyle='label-sm' className='cloudConsoleClamp'>{item.title}</Text>
                  <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleClamp'>{item.detail}</Text>
                </span>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNoWrap'>{ago(item.at)}</Text>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

interface AccountMenuProps {
  onShortcuts(): void
}

function AccountMenu({ onShortcuts }: AccountMenuProps) {
  const { api, navigate, notify } = useConsole();

  return (
    <Menu placement='bottom-end' size='sm'>
      <MenuTrigger asChild>
        <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Account: ${api.you.name}`} className='cloudConsoleAccount'>
          <Avatar size='sm' aria-hidden='true'><AvatarFallback>{initialsOf(api.you.name)}</AvatarFallback></Avatar>
        </Button>
      </MenuTrigger>
      <MenuContent className='cloudConsoleAccountMenu'>
        <div className='cloudConsoleAccountHeader'>
          <Text textStyle='label-sm' className='cloudConsoleTruncate'>{api.you.name}</Text>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{api.you.email}</Text>
        </div>
        <Separator />
        <MenuItem onClick={() => navigate({ page: 'settings' })}>
          <Icon size='sm'><ShieldCheckIcon /></Icon>
          Team and API keys
        </MenuItem>
        <MenuItem onClick={() => navigate({ page: 'billing' })}>
          <Icon size='sm'><WalletIcon /></Icon>
          Billing
        </MenuItem>
        <MenuItem onClick={onShortcuts}>
          <Icon size='sm'><KeyboardIcon /></Icon>
          Keyboard shortcuts
        </MenuItem>
        <Separator />
        <MenuItem onClick={() => notify({ tone: 'info', title: 'You are still signed in', description: 'Signing out is turned off in this demo.' })}>
          <Icon size='sm'><LogOutIcon /></Icon>
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

interface TopBarProps {
  route: Route
  onSearch(): void
  onShortcuts(): void
}

export function TopBar({ route, onSearch, onShortcuts }: TopBarProps) {
  return (
    <header className='cloudConsoleHeader'>
      <Trail route={route} />
      <div className='cloudConsoleHeaderTools'>
        <span className='cloudConsoleHideMobile'><ScopeSelect /></span>
        <ConnectionStatus />
        <Button size='sm' variant='secondary' appearance='ghost' className='cloudConsoleSearch' aria-keyshortcuts='Meta+K Control+K' onClick={onSearch}>
          <Icon size='sm'><SearchIcon /></Icon>
          <Text textStyle='body-sm' className='cloudConsoleSearchLabel'>Search</Text>
          <KbdShortcut textStyle='caption' aria-hidden='true' className='cloudConsoleSearchKeys'>
            <Kbd>⌘</Kbd><Kbd>K</Kbd>
          </KbdShortcut>
        </Button>
        <Notifications />
        <span className='cloudConsoleHideMobile'><AccountMenu onShortcuts={onShortcuts} /></span>
      </div>
    </header>
  );
}
