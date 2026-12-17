import { Fragment, useId, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import {
  Avatar,
  AvatarFallback,
  Button,
  Heading,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Separator,
  Sheet,
  SheetContent,
  SheetHandle,
  SheetClose,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import {
  BellIcon,
  ChevronLeftIcon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  LogOutIcon,
  PaletteIcon,
  ShieldIcon,
  UserRoundIcon,
  UsersIcon,
} from '@vega-ui/icons';
import type { Account, PageId } from '../data';
import { initialsOf } from '../lib/format';
import { CloseButton } from './common';

export const pages: { id: PageId, label: string, icon: ReactNode, group: string }[] = [
  { id: 'profile', label: 'Profile', icon: <UserRoundIcon />, group: 'Account' },
  { id: 'security', label: 'Security', icon: <ShieldIcon />, group: 'Account' },
  { id: 'notifications', label: 'Notifications', icon: <BellIcon />, group: 'Account' },
  { id: 'appearance', label: 'Appearance', icon: <PaletteIcon />, group: 'Account' },
  { id: 'team', label: 'Team', icon: <UsersIcon />, group: 'Workspace' },
  { id: 'billing', label: 'Billing', icon: <CreditCardIcon />, group: 'Workspace' },
];

const groups = [...new Set(pages.map((item) => item.group))];

const indexStyle = (index: number) => ({ '--index': index }) as CSSProperties;

interface NavListProps {
  page: PageId
  onNavigate(page: PageId): void
}

function NavList({ page, onNavigate }: NavListProps) {
  return (
    <ul className='workspaceNavList'>
      {pages.map((item) => (
        <li key={item.id}>
          <Button
            size='sm'
            variant='secondary'
            appearance={item.id === page ? 'ghost' : 'transparent'}
            aria-current={item.id === page ? 'page' : undefined}
            className='workspaceNavItem'
            onClick={() => onNavigate(item.id)}
          >
            <Icon size='sm'>{item.icon}</Icon>
            {item.label}
          </Button>
        </li>
      ))}
    </ul>
  );
}

function AccountIdentity({ account }: { account: Account }) {
  return (
    <>
      <Avatar size='sm' aria-hidden='true'>
        <AvatarFallback>{initialsOf(account.name, account.email)}</AvatarFallback>
      </Avatar>
      <span className='workspaceAccountText'>
        <Text textStyle='label-sm' className='workspaceTruncate'>{account.name === '' ? 'New member' : account.name}</Text>
        <Text textStyle='caption' className='workspaceMuted workspaceTruncate'>{account.email}</Text>
      </span>
    </>
  );
}

function RailHint({ label, collapsed, children }: { label: string, collapsed: boolean, children: ReactElement }) {
  if (!collapsed) return children;

  return (
    <Tooltip placement='right'>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent><Text textStyle='body-sm' aria-hidden='true'>{label}</Text></TooltipContent>
    </Tooltip>
  );
}

interface SidebarLinkProps extends NavListProps {
  item: (typeof pages)[number]
  index: number
  collapsed: boolean
}

function SidebarLink({ item, index, page, collapsed, onNavigate }: SidebarLinkProps) {
  return (
    <RailHint label={item.label} collapsed={collapsed}>
      <a
        href={`#/${item.id}`}
        className='workspaceSidebarRow'
        aria-current={item.id === page ? 'page' : undefined}
        onClick={(event) => {
          event.preventDefault();
          onNavigate(item.id);
        }}
      >
        <Icon size='lg'>{item.icon}</Icon>
        <span className='workspaceSidebarLabel' style={indexStyle(index)}>{item.label}</span>
      </a>
    </RailHint>
  );
}

interface SidebarProps extends NavListProps {
  account: Account
  collapsed: boolean
  onToggle(): void
  onSignOut(): void
}

export function Sidebar({ account, page, collapsed, onToggle, onNavigate, onSignOut }: SidebarProps) {
  const current = pages.find((item) => item.id === page) ?? pages[0];
  const rows = pages.indexOf(current);
  const headings = groups.indexOf(current.group) + 1;
  const name = account.name === '' ? account.email : account.name;
  let order = 0;

  return (
    <aside className='workspaceSidebar' data-collapsed={collapsed || undefined}>
      <div className='workspaceSidebarTop'>
        <span className='workspaceLogo' aria-hidden='true'>{initialsOf(account.workspace, 'W')}</span>
        <div className='workspaceBrandText workspaceSidebarLabel' style={indexStyle(0)}>
          <Text textStyle='label' className='workspaceTruncate'>{account.workspace}</Text>
          <Text textStyle='caption' className='workspaceMuted workspaceTruncate'>Workspace settings</Text>
        </div>
        <Button
          square
          size='sm'
          variant='secondary'
          appearance='transparent'
          className='workspaceSidebarToggle'
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggle}
        >
          <Icon size='md' className='workspaceSidebarChevron'><ChevronLeftIcon /></Icon>
        </Button>
      </div>
      <nav aria-label='Settings' className='workspaceSidebarNav'>
        <span className='workspaceSidebarHighlight' aria-hidden='true' style={{ '--rows': rows, '--headings': headings } as CSSProperties} />
        {groups.map((group) => (
          <Fragment key={group}>
            <Text textStyle='caption' className='workspaceSidebarHeading'>
              <span className='workspaceSidebarLabel' style={indexStyle((order += 1))}>{group}</span>
            </Text>
            {pages.filter((item) => item.group === group).map((item) => (
              <SidebarLink key={item.id} item={item} index={(order += 1)} page={page} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
          </Fragment>
        ))}
      </nav>
      <Menu placement='top-start' size='sm'>
        <RailHint label={name} collapsed={collapsed}>
          <MenuTrigger asChild>
            <Button variant='secondary' appearance='transparent' className='workspaceAccount' aria-label={`Account: ${name}`}>
              <AccountIdentity account={account} />
              <Icon size='sm' className='workspaceMuted workspaceSidebarLabel'><ChevronsUpDownIcon /></Icon>
            </Button>
          </MenuTrigger>
        </RailHint>
        <MenuContent>
          <MenuItem onClick={() => onNavigate('profile')}>
            <Icon size='sm'><UserRoundIcon /></Icon>
            Your profile
          </MenuItem>
          <Separator />
          <MenuItem onClick={onSignOut}>
            <Icon size='sm'><LogOutIcon /></Icon>
            Sign out
          </MenuItem>
        </MenuContent>
      </Menu>
    </aside>
  );
}

interface MobileNavProps extends NavListProps {
  account: Account
  onSignOut(): void
  open: boolean
  onChangeOpen(open: boolean): void
  container: HTMLElement | null
}

export function MobileNav({ account, page, onNavigate, onSignOut, open, onChangeOpen, container }: MobileNavProps) {
  const titleId = useId();

  const navigate = (next: PageId) => {
    onChangeOpen(false);
    onNavigate(next);
  };

  return (
    <Sheet open={open} onChangeOpen={onChangeOpen}>
      <SheetContent container={container} aria-labelledby={titleId} className='workspaceSheet'>
        <SheetHandle aria-label='Resize navigation' />
        <div className='workspaceSheetHeader'>
          <Heading id={titleId} as='h2' textStyle='title-sm' className='workspaceTruncate'>{account.workspace}</Heading>
          <SheetClose asChild>
            <CloseButton />
          </SheetClose>
        </div>
        <nav aria-label='Settings'>
          <NavList page={page} onNavigate={navigate} />
        </nav>
        <Separator />
        <div className='workspaceSheetAccount'>
          <AccountIdentity account={account} />
          <Button size='sm' variant='secondary' appearance='ghost' onClick={onSignOut}>Sign out</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
