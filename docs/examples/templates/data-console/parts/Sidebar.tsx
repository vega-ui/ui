import type { ReactNode } from 'react';
import { Badge, Button, Icon, Text, Tooltip, TooltipContent, TooltipTrigger, type ButtonProps } from '@vega-ui/react';
import { ArrowLeftRightIcon, FileChartColumnIcon, LayoutDashboardIcon, ListTreeIcon, ShoppingBagIcon } from '@vega-ui/icons';
import type { PageId } from '../data';
import type { Layout } from './useLayout';

export interface NavigationItem {
  id: PageId
  label: string
  icon: ReactNode
  digit: string
}

export const navigation: NavigationItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboardIcon />, digit: '1' },
  { id: 'transactions', label: 'Transactions', icon: <ArrowLeftRightIcon />, digit: '2' },
  { id: 'orders', label: 'Orders', icon: <ShoppingBagIcon />, digit: '3' },
  { id: 'accounts', label: 'Accounts', icon: <ListTreeIcon />, digit: '4' },
  { id: 'reports', label: 'Reports', icon: <FileChartColumnIcon />, digit: '5' },
];

interface NavButtonProps extends ButtonProps {
  item: NavigationItem
  current: boolean
  onNavigate(page: PageId): void
}

function NavButton({ item, current, onNavigate, ...props }: NavButtonProps) {
  return (
    <Button
      {...props}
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

function RailButton(props: NavButtonProps) {
  return (
    <Tooltip placement='right'>
      <TooltipTrigger asChild>
        <NavButton {...props} aria-label={props.item.label} />
      </TooltipTrigger>
      <TooltipContent><Text textStyle='body-sm'>{props.item.label}</Text></TooltipContent>
    </Tooltip>
  );
}

interface SidebarProps {
  page: PageId
  layout: Layout
  closedThrough: string | null
  onNavigate(page: PageId): void
}

export function Sidebar({ page, layout, closedThrough, onNavigate }: SidebarProps) {
  if (layout === 'mobile') {
    return (
      <nav aria-label='Sections' className='dataConsoleTabs'>
        {navigation.map((item) => (
          <NavButton key={item.id} item={item} current={item.id === page} onNavigate={onNavigate} />
        ))}
      </nav>
    );
  }

  const Item = layout === 'tablet' ? RailButton : NavButton;

  return (
    <aside className='dataConsoleSidebar'>
      <div className='dataConsoleBrand'>
        <span className='dataConsoleLogo' aria-hidden='true'>A</span>
        <div className='dataConsoleBrandText'>
          <Text textStyle='label'>Arcfield Trading</Text>
          <Text textStyle='caption' className='dataConsoleMuted'>Finance console</Text>
        </div>
      </div>
      <nav aria-label='Sections' className='dataConsoleNav'>
        {navigation.map((item) => (
          <Item key={item.id} item={item} current={item.id === page} onNavigate={onNavigate} />
        ))}
      </nav>
      <div className='dataConsoleSidebarFooter'>
        <Text textStyle='caption' className='dataConsoleMuted'>Books closed through</Text>
        <div className='dataConsoleSidebarStatus'>
          <Text textStyle='label-sm'>{closedThrough ?? 'No period yet'}</Text>
          {closedThrough && <Badge variant='success'>Reconciled</Badge>}
        </div>
      </div>
    </aside>
  );
}
