import { useState } from 'react';
import { Skeleton, Text } from '@vega-ui/react';
import type { Account } from '../data';
import { plural } from '../format';
import { PageHeader } from '../parts/CardHeader';
import { ErrorState } from '../parts/States';
import { useRequest } from '../parts/useRequest';
import { AccountDetails } from './accounts/AccountDetails';
import { AccountDialog, type DialogMode } from './accounts/AccountDialog';
import { AccountTree, type AccountAction } from './accounts/AccountTree';
import { changeAccount, countAccounts, createChild, findPath } from './accounts/tree';
import type { PageProps } from './types';

const skeletonRows = [72, 56, 64, 48, 80, 60, 52, 70, 58, 66];

function AccountsSkeleton() {
  return (
    <div className='dataConsoleAccounts' aria-busy='true'>
      <div className='dataConsoleTreePane'>
        {skeletonRows.map((width, index) => (
          <Skeleton key={index} className='dataConsoleTreeSkeleton' style={{ inlineSize: `${width}%`, marginInlineStart: `${(index % 3) * 16}px` }} />
        ))}
      </div>
      <div className='dataConsoleAccountPane'>
        <Text textStyle='title'><Skeleton>Operating account</Skeleton></Text>
        <Text textStyle='body-sm'><Skeleton>Asset · 1111</Skeleton></Text>
        <Skeleton className='dataConsoleBalanceSkeleton' />
      </div>
    </div>
  );
}

export function AccountsPage({ api, layout, notices, container }: PageProps) {
  const { state, retry, update } = useRequest(api.loadAccounts, null);
  const [selected, setSelected] = useState<string | null>('1111');
  const [expanded, setExpanded] = useState<string[]>(['1000', '1100', '1110']);
  const [showDetails, setShowDetails] = useState(false);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogMode>('rename');
  const [dialogOpen, setDialogOpen] = useState(false);

  const accounts = state.status === 'ready' ? state.data : null;
  const mobile = layout === 'mobile';

  if (accounts === null) {
    return (
      <div className='dataConsolePage dataConsolePageFill'>
        <PageHeader title='Accounts' description='Chart of accounts with balances and recent entries.' />
        {state.status === 'error' && <ErrorState title='Accounts could not be loaded' message={state.message} onRetry={retry} />}
        {state.status === 'loading' && <AccountsSkeleton />}
      </div>
    );
  }

  const fallback = accounts[0].id;
  const path = findPath(accounts, selected ?? fallback);
  const current = path.length > 0 ? path[path.length - 1] : accounts[0];
  const currentPath = path.length > 0 ? path : [accounts[0]];
  const targetPath = targetId === null ? [] : findPath(accounts, targetId);
  const target = targetPath.length > 0 ? targetPath[targetPath.length - 1] : null;

  const select = (id: string | null) => {
    if (id === null) return;

    setSelected(id);
    setShowDetails(true);
    const ancestors = findPath(accounts, id).slice(0, -1).map((account) => account.id);
    const missing = ancestors.filter((ancestor) => !expanded.includes(ancestor));
    if (missing.length > 0) setExpanded([...expanded, ...missing]);
  };

  const run = (action: AccountAction, account: Account) => {
    setTargetId(account.id);

    if (action !== 'archive') {
      setDialog(action);
      setDialogOpen(true);
      return;
    }

    const archived = !account.archived;
    update((list) => changeAccount(list, account.id, (item) => ({ ...item, archived })));
    notices.add({
      title: archived ? `${account.name} archived` : `${account.name} restored`,
      description: archived ? 'Its balance is left out of the totals.' : undefined,
      tone: 'success',
      action: { label: 'Undo', onAction: () => update((list) => changeAccount(list, account.id, (item) => ({ ...item, archived: !archived }))) },
    }, { timeout: 6000 });
  };

  const runOnTarget = (action: AccountAction) => {
    if (target !== null) run(action, target);
  };

  const submitDialog = (name: string) => {
    if (target === null) return;

    setDialogOpen(false);

    if (dialog === 'rename') {
      update((list) => changeAccount(list, target.id, (item) => ({ ...item, name })));
      return;
    }

    const child = createChild(target, name);
    update((list) => changeAccount(list, target.id, (item) => ({ ...item, children: [...(item.children ?? []), child] })));
    setExpanded([...expanded, target.id]);
    setSelected(child.id);
  };

  const showTree = !mobile || !showDetails;
  const showPane = !mobile || showDetails;

  return (
    <div className='dataConsolePage dataConsolePageFill'>
      <PageHeader title='Accounts' description={`${plural(countAccounts(accounts), 'account')} in the chart. ${mobile ? 'Press and hold' : 'Right-click'} an account for actions.`} />
      <div className='dataConsoleAccounts'>
        {showTree && (
          <div className='dataConsoleTreePane'>
            <AccountTree
              accounts={accounts}
              selected={current.id}
              expanded={expanded}
              target={target}
              onSelect={select}
              onChangeExpanded={setExpanded}
              onTarget={setTargetId}
              onAction={runOnTarget}
            />
          </div>
        )}
        {showPane && (
          <div className='dataConsoleAccountPane'>
            <AccountDetails
              path={currentPath}
              showBack={mobile}
              onBack={() => setShowDetails(false)}
              onSelect={select}
              onAction={(action) => run(action, current)}
            />
          </div>
        )}
      </div>
      <AccountDialog container={container} compact={layout === 'mobile'} mode={dialog} account={target} open={dialogOpen} onChangeOpen={setDialogOpen} onSubmit={submitDialog} />
    </div>
  );
}
