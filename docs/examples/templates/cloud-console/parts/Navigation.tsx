import { Fragment, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Avatar,
  AvatarFallback,
  Button,
  Icon,
  Separator,
  Sheet,
  SheetContent,
  SheetHandle,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import {
  ActivityIcon,
  ArrowUpCircleIcon,
  ChevronLeftIcon,
  CloudIcon,
  EllipsisIcon,
  LayersIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  WalletIcon,
} from '@vega-ui/icons';
import { LATEST_VERSION, type PageId } from '../data';
import { useConsole, type Route } from '../lib/context';
import { useClusters } from '../lib/store';
import { hashOf } from '../lib/useHashRoute';
import { useResource } from '../lib/useResource';
import { initialsOf, plural } from '../format';
import { ScopeSelect } from './ScopeSelect';

export interface NavigationItem {
  id: PageId
  label: string
  icon: ReactNode
  key: string
  group: string
  pages: PageId[]
}

export const navigation: NavigationItem[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboardIcon />, key: 'o', group: '', pages: ['overview'] },
  { id: 'services', label: 'Services', icon: <LayersIcon />, key: 's', group: 'Resources', pages: ['services', 'service', 'new-service', 'new-cluster'] },
  { id: 'activity', label: 'Activity', icon: <ActivityIcon />, key: 'a', group: 'Operations', pages: ['activity', 'incident'] },
  { id: 'billing', label: 'Billing', icon: <WalletIcon />, key: 'b', group: 'Account', pages: ['billing'] },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon />, key: 'e', group: 'Account', pages: ['settings'] },
];

const groups = [...new Set(navigation.map((item) => item.group))];

export const sectionOf = (page: PageId) => navigation.find((item) => item.pages.includes(page)) ?? navigation[0];

function useCounts(): Partial<Record<PageId, number>> {
  const clusters = useClusters();
  const incidents = useResource('incidents');
  const open = incidents.state.status === 'ready' ? incidents.state.data.filter((incident) => incident.status === 'open').length : 0;

  return { services: clusters.length, activity: open };
}

interface NavButtonProps {
  item: NavigationItem
  current: boolean
  count?: number
  onNavigate(route: Route): void
}

function NavButton({ item, current, count = 0, onNavigate }: NavButtonProps) {
  return (
    <Button
      size='sm'
      variant='secondary'
      appearance={current ? 'ghost' : 'transparent'}
      aria-current={current ? 'page' : undefined}
      className='cloudConsoleNavItem'
      onClick={() => onNavigate({ page: item.id })}
    >
      <Icon size='sm'>{item.icon}</Icon>
      <span className='cloudConsoleNavLabel'>{item.label}</span>
      {count > 0 && <span className='cloudConsoleNavCount cloudConsoleNumeric' data-attention={item.id === 'activity' || undefined}>{count}</span>}
    </Button>
  );
}

interface SidebarLinkProps {
  item: NavigationItem
  index: number
  current: boolean
  count: number
  collapsed: boolean
}

function SidebarLink({ item, index, current, count, collapsed }: SidebarLinkProps) {
  const { navigate } = useConsole();
  const route: Route = { page: item.id };

  const link = (
    <a
      href={hashOf(route)}
      className='cloudConsoleSidebarRow'
      aria-current={current ? 'page' : undefined}
      style={{ '--index': index } as CSSProperties}
      onClick={(event) => { event.preventDefault(); navigate(route); }}
    >
      <Icon size='lg'>{item.icon}</Icon>
      <span className='cloudConsoleSidebarLabel'>{item.label}</span>
      {count > 0 && <span className='cloudConsoleSidebarLabel cloudConsoleNavCount cloudConsoleNumeric' data-attention={item.id === 'activity' || undefined}>{count}</span>}
    </a>
  );

  if (!collapsed) return link;

  return (
    <Tooltip placement='right'>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent><Text textStyle='body-sm'>{count > 0 ? `${item.label} · ${count}` : item.label}</Text></TooltipContent>
    </Tooltip>
  );
}

function UpgradeNotice({ collapsed, index }: { collapsed: boolean, index: number }) {
  const { navigate } = useConsole();
  const clusters = useClusters();
  const behind = clusters.filter((cluster) => cluster.version !== LATEST_VERSION).length;
  if (behind === 0) return null;

  const review = () => navigate({ page: 'services', filter: 'clusters' });
  const icon = (
    <button type='button' className='cloudConsoleUpgradeIcon' aria-label={`Version ${LATEST_VERSION} is out. Review ${plural(behind, 'cluster')}`} inert={!collapsed} onClick={review}>
      <Icon size='lg'><ArrowUpCircleIcon /></Icon>
      <span className='cloudConsoleUpgradeDot' aria-hidden='true' />
    </button>
  );

  return (
    <div className='cloudConsoleUpgrade' style={{ '--index': index } as CSSProperties}>
      {collapsed ? (
        <Tooltip placement='right'>
          <TooltipTrigger asChild>{icon}</TooltipTrigger>
          <TooltipContent><Text textStyle='body-sm'>Version {LATEST_VERSION} is out · {plural(behind, 'cluster')} can be upgraded</Text></TooltipContent>
        </Tooltip>
      ) : icon}
      <div className='cloudConsoleUpgradeText cloudConsoleSidebarLabel' inert={collapsed}>
        <Text textStyle='label-sm'>Version {LATEST_VERSION} is out</Text>
        <Text textStyle='caption' className='cloudConsoleMuted'>{plural(behind, 'cluster')} can be upgraded.</Text>
        <Button size='sm' variant='primary' appearance='ghost' className='cloudConsoleSidebarCardAction' onClick={review}>Review</Button>
      </div>
    </div>
  );
}

interface SidebarProps {
  page: PageId
  collapsed: boolean
  onToggle(): void
}

export function Sidebar({ page, collapsed, onToggle }: SidebarProps) {
  const section = sectionOf(page);
  const counts = useCounts();
  const rows = navigation.findIndex((item) => item.id === section.id);
  const headings = groups.slice(0, groups.indexOf(section.group) + 1).filter((group) => group !== '').length;
  let order = 0;

  return (
    <aside className='cloudConsoleSidebar' data-collapsed={collapsed || undefined}>
      <div className='cloudConsoleSidebarTop'>
        <span className='cloudConsoleLogo' aria-hidden='true'><Icon size='sm'><CloudIcon /></Icon></span>
        <Text textStyle='label' className='cloudConsoleSidebarLabel cloudConsoleSidebarBrand' style={{ '--index': 0 } as CSSProperties}>Fieldstone</Text>
        <Button
          square
          size='sm'
          variant='secondary'
          appearance='transparent'
          className='cloudConsoleSidebarToggle'
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggle}
        >
          <Icon size='md' className='cloudConsoleSidebarChevron'><ChevronLeftIcon /></Icon>
        </Button>
      </div>
      <nav aria-label='Sections' className='cloudConsoleSidebarNav'>
        <span className='cloudConsoleSidebarHighlight' aria-hidden='true' style={{ '--rows': rows, '--headings': headings } as CSSProperties} />
        {groups.map((group) => (
          <Fragment key={group}>
            {group && <Text textStyle='caption' className='cloudConsoleSidebarHeading'><span className='cloudConsoleSidebarLabel' style={{ '--index': (order += 1) } as CSSProperties}>{group}</span></Text>}
            {navigation.filter((item) => item.group === group).map((item) => (
              <SidebarLink key={item.id} item={item} index={(order += 1)} current={item.id === section.id} count={counts[item.id] ?? 0} collapsed={collapsed} />
            ))}
          </Fragment>
        ))}
      </nav>
      <UpgradeNotice collapsed={collapsed} index={order + 1} />
    </aside>
  );
}

export const TAB_BAR_HEIGHT = 76;

const tabIds: PageId[] = ['overview', 'services', 'activity'];

interface TabButtonProps {
  icon: ReactNode
  label: string
  current: boolean
  count?: number
  expanded?: boolean
  onClick(): void
}

function TabButton({ icon, label, current, count = 0, expanded, onClick }: TabButtonProps) {
  return (
    <button type='button' className='cloudConsoleTab' aria-current={current ? 'page' : undefined} aria-expanded={expanded} onClick={onClick}>
      <span className='cloudConsoleTabIcon'>
        <Icon size='sm'>{icon}</Icon>
        {count > 0 && <span className='cloudConsoleBellBadge cloudConsoleNumeric' aria-hidden='true'>{count}</span>}
      </span>
      <span className='cloudConsoleTabLabel'>{label}</span>
      {count > 0 && <span className='cloudConsoleVisuallyHidden'>, {count} open</span>}
    </button>
  );
}

export function MobileNavigation({ page }: { page: PageId }) {
  const { api, navigate, root } = useConsole();
  const counts = useCounts();
  const [snapPoint, setSnapPoint] = useState(0);
  const section = sectionOf(page);
  const tabs = navigation.filter((item) => tabIds.includes(item.id));
  const rest = navigation.filter((item) => !tabIds.includes(item.id));
  const expanded = snapPoint === 1;

  const go = (route: Route) => {
    setSnapPoint(0);
    navigate(route);
  };

  return (
    <Sheet modal={false} defaultOpen snapPoints={[`${TAB_BAR_HEIGHT}px`, 1]} activeSnapPoint={snapPoint} onChangeActiveSnapPoint={setSnapPoint}>
      <SheetContent closedBy='none' container={root} aria-label='Navigation' className='cloudConsoleLayer cloudConsoleTabSheet'>
        <SheetHandle aria-label='Resize navigation' />
        <nav aria-label='Sections' className='cloudConsoleTabs'>
          {tabs.map((item) => (
            <TabButton key={item.id} icon={item.icon} label={item.label} current={item.id === section.id} count={item.id === 'activity' ? counts.activity : 0} onClick={() => go({ page: item.id })} />
          ))}
          <TabButton icon={<EllipsisIcon />} label='More' current={rest.includes(section)} expanded={expanded} onClick={() => setSnapPoint(expanded ? 0 : 1)} />
        </nav>
        <div className='cloudConsoleTabSheetMore' inert={!expanded}>
          <nav aria-label='More sections' className='cloudConsoleNav'>
            {rest.map((item) => (
              <NavButton key={item.id} item={item} current={item.id === section.id} onNavigate={go} />
            ))}
          </nav>
          <Separator />
          <div className='cloudConsoleField'>
            <Text textStyle='label-sm' className='cloudConsoleMuted'>Region scope</Text>
            <ScopeSelect wide />
          </div>
          <Separator />
          <div className='cloudConsoleSheetAccount'>
            <Avatar size='sm' aria-hidden='true'><AvatarFallback>{initialsOf(api.you.name)}</AvatarFallback></Avatar>
            <div className='cloudConsoleStack cloudConsoleShrink'>
              <Text textStyle='label-sm' className='cloudConsoleTruncate'>{api.you.name}</Text>
              <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{api.you.email}</Text>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
