import { useDeferredValue, useId, useMemo, useRef, useState } from 'react';
import {
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Separator,
  Skeleton,
  Text,
  TextField,
  TextFieldInput,
  Toggle,
  ToggleGroup,
  ToggleGroupToggle,
  Toolbar,
  ToolbarItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import { ArrowLeftRightIcon, ChevronDownIcon, DownloadIcon, Rows4Icon, SearchIcon, SearchXIcon } from '@vega-ui/icons';
import type { TransactionFilter } from '../data';
import { count, plural } from '../format';
import { PageHeader } from '../parts/CardHeader';
import { EmptyState, ErrorState } from '../parts/States';
import { useRequest } from '../parts/useRequest';
import { TransactionsGrid, columns } from './transactions/TransactionsGrid';
import type { PageProps } from './types';

const filters: { value: TransactionFilter, label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expenses' },
  { value: 'transfer', label: 'Transfers' },
];

const formats = [
  { id: 'csv', label: 'CSV', description: 'Plain text, any app' },
  { id: 'xlsx', label: 'Excel workbook', description: 'One sheet per month' },
];

const skeletonRows = Array.from({ length: 14 }, (_, row) => row);

function GridSkeleton({ rowHeight }: { rowHeight: number }) {
  return (
    <div className='dataConsoleGridFrame' aria-busy='true'>
      <div className='dataConsoleGrid dataConsoleGridStatic'>
        <div className='dataConsoleGridHead'>
          <div className='dataConsoleGridRow'>
            {columns.map((column) => <div key={column} role='presentation'>{column}</div>)}
          </div>
        </div>
        {skeletonRows.map((row) => (
          <div key={row} className='dataConsoleGridRow' style={{ blockSize: rowHeight }}>
            {columns.map((column) => <div key={column}><Skeleton className='dataConsoleGridSkeleton' /></div>)}
          </div>
        ))}
      </div>
      <div className='dataConsoleStatusBar'>
        <Text textStyle='caption' className='dataConsoleMuted'>Loading transactions…</Text>
      </div>
    </div>
  );
}

export function TransactionsPage({ api, notices, intent, onNavigate }: PageProps) {
  const labelId = useId();
  const { state, retry } = useRequest(api.loadTransactions, null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<TransactionFilter>(intent === 'income' ? 'income' : 'all');
  const [dense, setDense] = useState(false);
  const exports = useRef(0);
  const search = useDeferredValue(query);
  const source = state.status === 'ready' ? state.data : null;
  const rows = useMemo(() => (source === null ? null : source.select(search, filter)), [source, search, filter]);
  const rowHeight = dense ? 32 : 40;
  const total = source === null ? 0 : source.count;
  const shown = rows === null ? total : rows.length;

  const changeFilter = (value: string) => {
    const next = filters.find((item) => item.value === value);
    setFilter(next === undefined ? 'all' : next.value);
  };

  const runExport = (format: string) => {
    const attempt = exports.current;
    exports.current += 1;
    const file = `transactions.${format}`;
    const progress = notices.add({ title: `Exporting ${plural(shown, 'row')}…`, tone: 'loading' });

    api.exportTransactions(shown, attempt).then(
      () => {
        notices.close(progress);
        notices.add(
          { title: `${file} is ready`, description: plural(shown, 'row'), tone: 'success', action: { label: 'Download', onAction: () => {} } },
          { timeout: 8000 },
        );
      },
      (error: Error) => {
        notices.close(progress);
        notices.add({ title: 'Export failed', description: error.message, tone: 'error', action: { label: 'Retry', onAction: () => runExport(format) } });
      },
    );
  };

  const clearFilters = () => {
    setQuery('');
    setFilter('all');
  };

  let description = 'Every posted and pending movement across your accounts.';
  if (source !== null) description = `${count.format(total)} transactions across 3 bank accounts.`;

  const ready = source !== null && total > 0;

  return (
    <div className='dataConsolePage dataConsolePageFill'>
      <PageHeader title='Transactions' description={description} />
      {state.status === 'error' && <ErrorState title='Transactions could not be loaded' message={state.message} onRetry={retry} />}
      {source !== null && total === 0 && (
        <div className='dataConsolePanel'>
          <EmptyState
            icon={<ArrowLeftRightIcon />}
            title='No transactions yet'
            description='Connect a bank account or import a statement. Every movement will be listed here.'
            action={<Button size='sm' onClick={() => onNavigate('accounts')}>Set up accounts</Button>}
          />
        </div>
      )}
      {(state.status === 'loading' || ready) && (
        <>
          <Toolbar aria-label='Transaction tools' className='dataConsoleToolbar'>
            <ToggleGroup aria-label='Type' size='sm' value={filter} onChangeValue={changeFilter} disabled={!ready}>
              {filters.map((item) => <ToggleGroupToggle key={item.value} value={item.value}>{item.label}</ToggleGroupToggle>)}
            </ToggleGroup>
            <Tooltip>
              <TooltipTrigger asChild>
                <ToolbarItem asChild>
                  <Toggle square size='sm' aria-label='Compact rows' pressed={dense} onChangePressed={setDense}>
                    <Icon size='sm'><Rows4Icon /></Icon>
                  </Toggle>
                </ToolbarItem>
              </TooltipTrigger>
              <TooltipContent><Text textStyle='body-sm'>Compact rows</Text></TooltipContent>
            </Tooltip>
            <Menu size='sm' placement='bottom-end'>
              <ToolbarItem asChild disabled={!ready}>
                <MenuTrigger asChild>
                  <Button size='sm' variant='secondary' appearance='ghost'>
                    <Icon size='sm'><DownloadIcon /></Icon>
                    Export
                    <Icon size='xs'><ChevronDownIcon /></Icon>
                  </Button>
                </MenuTrigger>
              </ToolbarItem>
              <MenuContent aria-label='Export format'>
                {formats.map((format) => (
                  <MenuItem key={format.id} onClick={() => runExport(format.id)} className='dataConsoleMenuItem'>
                    <span>{format.label}</span>
                    <Text textStyle='caption' className='dataConsoleMuted'>{format.description}</Text>
                  </MenuItem>
                ))}
              </MenuContent>
            </Menu>
            <Separator orientation='vertical' className='dataConsoleToolbarSeparator' />
            <TextField size='sm' className='dataConsoleToolbarSearch'>
              <Icon size='sm' aria-hidden className='dataConsoleFieldIcon'><SearchIcon /></Icon>
              <ToolbarItem asChild>
                <TextFieldInput
                  type='search'
                  aria-label='Search transactions'
                  placeholder='Counterparty or category'
                  value={query}
                  disabled={!ready}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
              </ToolbarItem>
            </TextField>
          </Toolbar>
          <Text id={labelId} className='dataConsoleVisuallyHidden'>Transactions</Text>
          {source === null && <GridSkeleton rowHeight={rowHeight} />}
          {source !== null && shown === 0 && (
            <div className='dataConsolePanel'>
              <EmptyState
                icon={<SearchXIcon />}
                title='No transactions match'
                description={`Nothing found for “${query}” in ${filters.find((item) => item.value === filter)?.label.toLowerCase()}.`}
                action={<Button size='sm' variant='secondary' appearance='ghost' onClick={clearFilters}>Clear filters</Button>}
              />
            </div>
          )}
          {source !== null && shown > 0 && (
            <TransactionsGrid key={`${search}|${filter}`} labelId={labelId} source={source} rows={rows} rowHeight={rowHeight} />
          )}
        </>
      )}
    </div>
  );
}
