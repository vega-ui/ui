import { useId, type ReactNode } from 'react';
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
} from '@vega-ui/react';
import {
  BellIcon,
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

export const pages: { id: PageId, label: string, icon: ReactNode }[] = [
  { id: 'profile', label: 'Profile', icon: <UserRoundIcon /> },
  { id: 'team', label: 'Team', icon: <UsersIcon /> },
  { id: 'billing', label: 'Billing', icon: <CreditCardIcon /> },
  { id: 'security', label: 'Security', icon: <ShieldIcon /> },
  { id: 'notifications', label: 'Notifications', icon: <BellIcon /> },
  { id: 'appearance', label: 'Appearance', icon: <PaletteIcon /> },
];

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

function WorkspaceMark({ account }: { account: Account }) {
  return (
    <div className='workspaceBrand'>
      <span className='workspaceLogo' aria-hidden='true'>{initialsOf(account.workspace, 'W')}</span>
      <div className='workspaceBrandText'>
        <Text textStyle='label' className='workspaceTruncate'>{account.workspace}</Text>
        <Text textStyle='caption' className='workspaceMuted workspaceTruncate'>Workspace settings</Text>
      </div>
    </div>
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

interface SidebarProps extends NavListProps {
  account: Account
  onSignOut(): void
}

export function Sidebar({ account, page, onNavigate, onSignOut }: SidebarProps) {
  return (
    <aside className='workspaceSidebar'>
      <WorkspaceMark account={account} />
      <nav aria-label='Settings' className='workspaceNav'>
        <NavList page={page} onNavigate={onNavigate} />
      </nav>
      <Menu placement='top-start' size='sm'>
        <MenuTrigger asChild>
          <Button variant='secondary' appearance='transparent' className='workspaceAccount' aria-label={`Account: ${account.name || account.email}`}>
            <AccountIdentity account={account} />
            <Icon size='sm' className='workspaceMuted'><ChevronsUpDownIcon /></Icon>
          </Button>
        </MenuTrigger>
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

interface MobileNavProps extends SidebarProps {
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
