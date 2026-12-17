import { Fragment, useId, type MouseEvent } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Card,
  Heading,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
} from '@vega-ui/react';
import { ArrowLeftIcon, ChevronRightIcon, EllipsisIcon, ReceiptIcon } from '@vega-ui/icons';
import { fromIsoDate, getEntries, type Account } from '../../data';
import { mediumDate, money } from '../../format';
import { EmptyState } from '../../parts/States';
import { Status } from '../../parts/Status';
import type { AccountAction } from './AccountTree';
import { getAccountType } from './tree';

interface AccountDetailsProps {
  path: Account[]
  showBack: boolean
  onBack(): void
  onSelect(id: string): void
  onAction(action: AccountAction): void
}

function AccountPath({ path, onSelect }: { path: Account[], onSelect(id: string): void }) {
  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    onSelect(id);
  };

  return (
    <Breadcrumb aria-label='Account path' size='sm' className='dataConsoleAccountPath'>
      <BreadcrumbList>
        {path.map((account, index) => (
          <Fragment key={account.id}>
            {index > 0 && (
              <BreadcrumbSeparator>
                <Icon width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' className='dataConsoleDirectional' /></Icon>
              </BreadcrumbSeparator>
            )}
            <BreadcrumbItem>
              {index === path.length - 1
                ? <BreadcrumbLink current>{account.name}</BreadcrumbLink>
                : <BreadcrumbLink href={`#${account.code}`} onClick={(event) => go(event, account.id)}>{account.name}</BreadcrumbLink>}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function SubAccounts({ account, onSelect }: { account: Account, onSelect(id: string): void }) {
  const children = account.children ?? [];

  return (
    <div className='dataConsoleTableScroll'>
      <Table className='dataConsoleTable' aria-label={`Sub-accounts of ${account.name}`}>
        <TableHead>
          <TableRow>
            <TableHeading scope='col'>Account</TableHeading>
            <TableHeading scope='col' className='dataConsoleEnd'>Balance</TableHeading>
          </TableRow>
        </TableHead>
        <TableBody>
          {children.map((child) => (
            <TableRow key={child.id}>
              <TableData className='dataConsoleNameCell'>
                <Button size='sm' variant='primary' appearance='transparent' className='dataConsoleInlineLink' onClick={() => onSelect(child.id)}>
                  <span className='dataConsoleTruncate'>{child.name}</span>
                </Button>
                <Text textStyle='caption' className='dataConsoleMuted dataConsoleNumeric'>{child.code}</Text>
              </TableData>
              <TableData className='dataConsoleEnd dataConsoleNumeric dataConsoleNoWrap'>{money.format(child.balance)}</TableData>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Entries({ account, onAdd }: { account: Account, onAdd(): void }) {
  const entries = getEntries(account);

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptIcon />}
        title='No entries yet'
        description='Entries appear once transactions are posted to this account.'
        action={<Button size='sm' variant='secondary' appearance='ghost' onClick={onAdd}>Add a sub-account</Button>}
      />
    );
  }

  return (
    <div className='dataConsoleTableScroll'>
      <Table className='dataConsoleTable' aria-label={`Recent entries of ${account.name}`}>
        <TableHead>
          <TableRow>
            <TableHeading scope='col'>Date</TableHeading>
            <TableHeading scope='col'>Description</TableHeading>
            <TableHeading scope='col' className='dataConsoleEnd'>Amount</TableHeading>
          </TableRow>
        </TableHead>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableData className='dataConsoleNoWrap dataConsoleNumeric dataConsoleMuted'>{mediumDate.format(fromIsoDate(entry.date))}</TableData>
              <TableData>{entry.description}</TableData>
              <TableData className='dataConsoleEnd dataConsoleNumeric dataConsoleNoWrap' data-positive={entry.amount > 0 || undefined}>
                {money.format(entry.amount)}
              </TableData>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function AccountDetails({ path, showBack, onBack, onSelect, onAction }: AccountDetailsProps) {
  const titleId = useId();
  const account = path[path.length - 1];
  const group = account.children !== undefined && account.children.length > 0;

  return (
    <section aria-labelledby={titleId} className='dataConsoleAccount'>
      {showBack && (
        <Button size='sm' variant='secondary' appearance='transparent' className='dataConsoleBack' onClick={onBack}>
          <Icon size='sm'><ArrowLeftIcon className='dataConsoleDirectional' /></Icon>
          All accounts
        </Button>
      )}
      <AccountPath path={path} onSelect={onSelect} />
      <div className='dataConsoleDialogHeader'>
        <div className='dataConsoleCardTitle'>
          <div className='dataConsoleDetailsTitle'>
            <Heading id={titleId} as='h2' textStyle='title' className='dataConsoleWrap'>{account.name}</Heading>
            {account.archived && <Status tone='neutral'>Archived</Status>}
          </div>
          <Text textStyle='body-sm' className='dataConsoleMuted dataConsoleNumeric'>{getAccountType(account)} · {account.code}</Text>
        </div>
        <Menu size='sm' placement='bottom-end'>
          <MenuTrigger asChild>
            <Button square size='sm' variant='secondary' appearance='ghost' aria-label={`${account.name} actions`}>
              <Icon size='sm'><EllipsisIcon /></Icon>
            </Button>
          </MenuTrigger>
          <MenuContent aria-label={`${account.name} actions`}>
            <MenuItem onClick={() => onAction('rename')}>Rename…</MenuItem>
            <MenuItem onClick={() => onAction('add')}>Add sub-account…</MenuItem>
            <MenuItem onClick={() => onAction('archive')}>{account.archived ? 'Restore' : 'Archive'}</MenuItem>
          </MenuContent>
        </Menu>
      </div>
      <Card size='sm' className='dataConsoleCard dataConsoleBalance'>
        <Text textStyle='caption' className='dataConsoleMuted'>{group ? 'Balance of all sub-accounts' : 'Balance today'}</Text>
        <Text textStyle='title-lg' className='dataConsoleNumeric dataConsoleWrap' data-negative={account.balance < 0 || undefined}>{money.format(account.balance)}</Text>
      </Card>
      <Heading as='h3' textStyle='label-lg'>{group ? 'Sub-accounts' : 'Recent entries'}</Heading>
      {group ? <SubAccounts account={account} onSelect={onSelect} /> : <Entries account={account} onAdd={() => onAction('add')} />}
    </section>
  );
}
