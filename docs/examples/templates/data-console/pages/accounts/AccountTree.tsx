import type { MouseEvent } from 'react';
import {
  ContextMenu,
  ContextMenuTrigger,
  Icon,
  MenuContent,
  MenuItem,
  Separator,
  Text,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
} from '@vega-ui/react';
import { ArchiveIcon, ArchiveRestoreIcon, ChevronRightIcon, FolderPlusIcon, PencilIcon } from '@vega-ui/icons';
import type { Account } from '../../data';
import { compactMoney } from '../../format';
import { Status } from '../../parts/Status';

export type AccountAction = 'rename' | 'add' | 'archive';

function AccountRow({ account }: { account: Account }) {
  return (
    <>
      <span className='dataConsoleTreeName' title={account.name}>{account.name}</span>
      {account.archived && <Status tone='neutral'>Archived</Status>}
      <Text textStyle='caption' className='dataConsoleTreeBalance'>{compactMoney.format(account.balance)}</Text>
    </>
  );
}

function AccountItem({ account }: { account: Account }) {
  if (account.children === undefined || account.children.length === 0) {
    return (
      <TreeItem value={account.id} label={account.name} data-account={account.id} data-archived={account.archived || undefined}>
        <TreeItemLabel className='dataConsoleTreeRow'>
          <AccountRow account={account} />
        </TreeItemLabel>
      </TreeItem>
    );
  }

  return (
    <TreeItem value={account.id} label={account.name} data-account={account.id} data-archived={account.archived || undefined}>
      <TreeItemLabel className='dataConsoleTreeRow'>
        <TreeItemTrigger>
          <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
        </TreeItemTrigger>
        <AccountRow account={account} />
      </TreeItemLabel>
      <TreeGroup>
        {account.children.map((child) => <AccountItem key={child.id} account={child} />)}
      </TreeGroup>
    </TreeItem>
  );
}

interface AccountTreeProps {
  accounts: Account[]
  selected: string | null
  expanded: string[]
  target: Account | null
  onSelect(id: string | null): void
  onChangeExpanded(expanded: string[]): void
  onTarget(id: string): void
  onAction(action: AccountAction): void
}

export function AccountTree({ accounts, selected, expanded, target, onSelect, onChangeExpanded, onTarget, onAction }: AccountTreeProps) {
  const onContextMenu = (event: MouseEvent<HTMLUListElement>) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('[data-account]');
    if (item === null) return;

    const id = item.dataset.account;
    if (id !== undefined) onTarget(id);
  };

  const archived = target !== null && target.archived === true;

  return (
    <ContextMenu size='sm'>
      <ContextMenuTrigger asChild>
        <Tree
          aria-label='Chart of accounts'
          size='sm'
          value={selected}
          onChangeValue={onSelect}
          expanded={expanded}
          onChangeExpanded={onChangeExpanded}
          className='dataConsoleTree'
          onContextMenu={onContextMenu}
        >
          {accounts.map((account) => <AccountItem key={account.id} account={account} />)}
        </Tree>
      </ContextMenuTrigger>
      <MenuContent aria-label={target === null ? 'Account actions' : `${target.name} actions`}>
        <MenuItem disabled={target === null} onClick={() => onAction('rename')}>
          <Icon size='sm' className='dataConsoleMuted'><PencilIcon /></Icon>
          Rename…
        </MenuItem>
        <MenuItem disabled={target === null} onClick={() => onAction('add')}>
          <Icon size='sm' className='dataConsoleMuted'><FolderPlusIcon /></Icon>
          Add sub-account…
        </MenuItem>
        <Separator />
        <MenuItem disabled={target === null} onClick={() => onAction('archive')}>
          <Icon size='sm' className='dataConsoleMuted'>{archived ? <ArchiveRestoreIcon /> : <ArchiveIcon />}</Icon>
          {archived ? 'Restore' : 'Archive'}
        </MenuItem>
      </MenuContent>
    </ContextMenu>
  );
}
