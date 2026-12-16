import type { Account } from '../../data';

export const accountTypes: Record<string, string> = {
  1: 'Asset',
  2: 'Liability',
  3: 'Equity',
  4: 'Revenue',
  5: 'Expense',
};

export const getAccountType = (account: Account) => accountTypes[account.code.charAt(0)] ?? 'Account';

export const findPath = (accounts: Account[], id: string): Account[] => {
  for (const account of accounts) {
    if (account.id === id) return [account];
    if (account.children === undefined) continue;

    const path = findPath(account.children, id);
    if (path.length > 0) return [account, ...path];
  }

  return [];
};

const sumBalances = (children: Account[]) => children.reduce((sum, child) => sum + (child.archived ? 0 : child.balance), 0);

export const changeAccount = (accounts: Account[], id: string, change: (account: Account) => Account): Account[] => {
  return accounts.map((account) => {
    if (account.id === id) return change(account);
    if (account.children === undefined) return account;

    const children = changeAccount(account.children, id, change);
    return { ...account, children, balance: sumBalances(children) };
  });
};

export const createChild = (parent: Account, name: string): Account => {
  const siblings = parent.children === undefined ? 0 : parent.children.length;
  const code = `${parent.code}.${siblings + 1}`;

  return { id: code, code, name, balance: 0 };
};

export const countAccounts = (accounts: Account[]): number => {
  return accounts.reduce((sum, account) => sum + 1 + (account.children === undefined ? 0 : countAccounts(account.children)), 0);
};
