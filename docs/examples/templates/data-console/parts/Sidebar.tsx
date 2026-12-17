import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Button, Icon, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vega-ui/react';
import {
  ArrowLeftRightIcon,
  BookCheckIcon,
  ChevronLeftIcon,
  FileChartColumnIcon,
  LayoutDashboardIcon,
  ListTreeIcon,
  ShoppingBagIcon,
} from '@vega-ui/icons';
import type { PageId } from '../data';
import { Status } from './Status';
import type { Layout } from './useLayout';

export interface NavigationItem {
  id: PageId
  label: string
  icon: ReactNode
  digit: string
  group: string
}

export const navigation: NavigationItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboardIcon />, digit: '1', group: '' },
  { id: 'transactions', label: 'Transactions', icon: <ArrowLeftRightIcon />, digit: '2', group: 'Activity' },
  { id: 'orders', label: 'Orders', icon: <ShoppingBagIcon />, digit: '3', group: 'Activity' },
  { id: 'accounts', label: 'Accounts', icon: <ListTreeIcon />, digit: '4', group: 'Books' },
  { id: 'reports', label: 'Reports', icon: <FileChartColumnIcon />, digit: '5', group: 'Books' },
];

const groups = [...new Set(navigation.map((item) => item.group))];

const countLabels: Partial<Record<PageId, string>> = {
  transactions: 'pending',
  orders: 'pending',
  reports: 'failed',
};

interface NavButtonProps {
  item: NavigationItem
  current: boolean
  onNavigate(page: PageId): void
}

function NavButton({ item, current, onNavigate }: NavButtonProps) {
  return (
    <Button
      size='sm'
      variant='secondary'
      appearance={current ? 'ghost' : 'transparent'}
      aria-current={current ? 'page' : undefined}
      className='dataConsoleNavItem'
      onClick={() => onNavigate(item.id)}
    >
      <Icon size='sm'>{item.icon}</Icon>
      <span className='dataConsoleNavLabel'>{item.label}</span>
    </Button>
  );
}

interface SidebarLinkProps extends NavButtonProps {
  index: number
  count: number
  collapsed: boolean
}

function SidebarLink({ item, index, current, count, collapsed, onNavigate }: SidebarLinkProps) {
  const countLabel = countLabels[item.id];

  const link = (
    <a
      href={`#/${item.id}`}
      className='dataConsoleSidebarRow'
      aria-current={current ? 'page' : undefined}
      style={{ '--index': index } as CSSProperties}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(item.id);
      }}
    >
      <Icon size='lg'>{item.icon}</Icon>
      <span className='dataConsoleSidebarLabel'>{item.label}</span>
      {count > 0 && (
        <span className='dataConsoleSidebarLabel dataConsoleNavCount dataConsoleNumeric' data-attention={item.id === 'reports' || undefined}>
          {count}
          <span className='dataConsoleVisuallyHidden'> {countLabel}</span>
        </span>
      )}
    </a>
  );

  if (!collapsed) return link;

  return (
    <Tooltip placement='right'>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent><Text textStyle='body-sm'>{count > 0 ? `${item.label} · ${count} ${countLabel}` : item.label}</Text></TooltipContent>
    </Tooltip>
  );
}

interface BooksNoticeProps {
  closedThrough: string | null
  collapsed: boolean
  index: number
  onNavigate(page: PageId): void
}

function BooksNotice({ closedThrough, collapsed, index, onNavigate }: BooksNoticeProps) {
  const title = closedThrough === null ? 'No period closed yet' : `Books closed through ${closedThrough}`;
  const summary = closedThrough === null ? title : `${title} · Reconciled`;

  const icon = (
    <button type='button' className='dataConsoleBooksIcon' aria-label={summary} inert={!collapsed} onClick={() => onNavigate('accounts')}>
      <Icon size='lg'><BookCheckIcon /></Icon>
    </button>
  );

  return (
    <div className='dataConsoleBooks' style={{ '--index': index } as CSSProperties}>
      {collapsed ? (
        <Tooltip placement='right'>
          <TooltipTrigger asChild>{icon}</TooltipTrigger>
          <TooltipContent><Text textStyle='body-sm'>{summary}</Text></TooltipContent>
        </Tooltip>
      ) : icon}
      <div className='dataConsoleBooksText dataConsoleSidebarLabel' inert={collapsed}>
        <Text textStyle='label-sm'>{title}</Text>
        {closedThrough !== null && <Status tone='positive'>Reconciled</Status>}
      </div>
    </div>
  );
}

interface SidebarProps {
  page: PageId
  layout: Layout
  collapsed: boolean
  counts: Partial<Record<PageId, number>>
  closedThrough: string | null
  onToggle(): void
  onNavigate(page: PageId): void
}

export function Sidebar({ page, layout, collapsed, counts, closedThrough, onToggle, onNavigate }: SidebarProps) {
  if (layout === 'mobile') {
    return (
      <nav aria-label='Sections' className='dataConsoleTabs'>
        {navigation.map((item) => (
          <NavButton key={item.id} item={item} current={item.id === page} onNavigate={onNavigate} />
        ))}
      </nav>
    );
  }

  const rows = navigation.findIndex((item) => item.id === page);
  const headings = groups.slice(0, groups.indexOf(navigation[rows].group) + 1).filter((group) => group !== '').length;
  let order = 0;

  return (
    <aside className='dataConsoleSidebar' data-collapsed={collapsed || undefined}>
      <div className='dataConsoleSidebarTop'>
        <span className='dataConsoleLogo' aria-hidden='true'>A</span>
        <span className='dataConsoleSidebarLabel dataConsoleSidebarBrand' style={{ '--index': 0 } as CSSProperties}>
          <Text textStyle='label' className='dataConsoleTruncate'>Arcfield Trading</Text>
          <Text textStyle='caption' className='dataConsoleMuted dataConsoleTruncate'>Finance console</Text>
        </span>
        <Button
          square
          size='sm'
          variant='secondary'
          appearance='transparent'
          className='dataConsoleSidebarToggle'
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggle}
        >
          <Icon size='md' className='dataConsoleSidebarChevron'><ChevronLeftIcon /></Icon>
        </Button>
      </div>
      <nav aria-label='Sections' className='dataConsoleSidebarNav'>
        <span className='dataConsoleSidebarHighlight' aria-hidden='true' style={{ '--rows': rows, '--headings': headings } as CSSProperties} />
        {groups.map((group) => (
          <Fragment key={group}>
            {group && <Text textStyle='caption' className='dataConsoleSidebarHeading'><span className='dataConsoleSidebarLabel' style={{ '--index': (order += 1) } as CSSProperties}>{group}</span></Text>}
            {navigation.filter((item) => item.group === group).map((item) => (
              <SidebarLink key={item.id} item={item} index={(order += 1)} current={item.id === page} count={counts[item.id] ?? 0} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
          </Fragment>
        ))}
      </nav>
      <BooksNotice closedThrough={closedThrough} collapsed={collapsed} index={order + 1} onNavigate={onNavigate} />
    </aside>
  );
}
