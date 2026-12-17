import { useState } from 'react';
import {
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  SelectOption,
  Separator,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { EllipsisIcon, FlagIcon, PackageCheckIcon, SearchIcon, SearchXIcon, ShoppingBagIcon } from '@vega-ui/icons';
import { createSampleOrder, fromIsoDate, type Order, type OrderStatus } from '../data';
import { count, plural } from '../format';
import { PageHeader } from '../parts/CardHeader';
import { CheckboxField, DateRangeInput, SelectField } from '../parts/fields';
import { Pager } from '../parts/Pager';
import { EmptyState, ErrorState } from '../parts/States';
import { useRequest } from '../parts/useRequest';
import { OrderDetails } from './orders/OrderDetails';
import { OrdersTable, type Sort, type SortKey } from './orders/OrdersTable';
import type { PageProps } from './types';

type StatusFilter = OrderStatus | 'all';

const statusOptions: { value: StatusFilter, label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'fulfilled', label: 'Fulfilled' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'cancelled', label: 'Cancelled' },
];

const sortLabels: Record<SortKey, string> = { number: 'order number', customer: 'customer', date: 'date placed', total: 'total' };

const compareOrders = (left: Order, right: Order, key: SortKey) => {
  if (key === 'customer') return left.customer.localeCompare(right.customer);
  if (key === 'total') return left.total - right.total;
  if (key === 'date') return left.date.localeCompare(right.date);
  return left.number - right.number;
};

interface Filters {
  query: string
  status: StatusFilter
  flagged: boolean
  range: [string, string]
}

const matchesFilters = (order: Order, filters: Filters) => {
  const needle = filters.query.trim().toLowerCase();
  const [start, end] = filters.range;
  const placed = new Date(order.date).getTime();

  if (filters.status !== 'all' && order.status !== filters.status) return false;
  if (filters.flagged && !order.flagged) return false;
  if (start !== '' && placed < fromIsoDate(start)) return false;
  if (end !== '' && placed >= fromIsoDate(end) + 86_400_000) return false;
  if (needle === '') return true;

  return String(order.number).includes(needle)
    || order.customer.toLowerCase().includes(needle)
    || order.email.toLowerCase().includes(needle);
};

const emptyFilters: Filters = { query: '', status: 'all', flagged: false, range: ['', ''] };

export function OrdersPage({ api, layout, notices, container, intent, orderId, onChangeOrder }: PageProps) {
  const { state, retry, update } = useRequest(api.loadOrders, null);
  const [filters, setFilters] = useState<Filters>({ ...emptyFilters, flagged: intent === 'flagged-orders' });
  const [sort, setSort] = useState<Sort>({ key: 'date', direction: 'descending' });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [detailsId, setDetailsId] = useState(orderId);
  if (orderId !== null && orderId !== detailsId) setDetailsId(orderId);

  const orders = state.status === 'ready' ? state.data : null;
  const visible = orders === null ? null : orders.filter((order) => matchesFilters(order, filters));
  if (visible !== null) {
    visible.sort((left, right) => {
      const result = compareOrders(left, right, sort.key);
      return sort.direction === 'ascending' ? result : -result;
    });
  }
  const pageOrders = visible === null ? null : visible.slice((page - 1) * pageSize, page * pageSize);
  const details = orders === null ? null : orders.find((order) => order.id === detailsId) ?? null;
  const detailsOpen = orderId !== null && details !== null;
  const selectedOrders = orders === null ? [] : orders.filter((order) => selected.has(order.id));
  const filtered = filters.query !== '' || filters.status !== 'all' || filters.flagged || filters.range[0] !== '';

  const changeFilters = (change: Partial<Filters>) => {
    setFilters({ ...filters, ...change });
    setPage(1);
  };

  const sortBy = (key: SortKey) => {
    if (key === sort.key) {
      setSort({ key, direction: sort.direction === 'ascending' ? 'descending' : 'ascending' });
      return;
    }
    setSort({ key, direction: key === 'customer' ? 'ascending' : 'descending' });
  };

  const select = (ids: string[], checked: boolean) => {
    const next = new Set(selected);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    setSelected(next);
  };

  const changeOrders = (change: (order: Order) => Order, ids: Set<string>) => {
    update((current) => current.map((order) => (ids.has(order.id) ? change(order) : order)));
  };

  const markFulfilled = () => {
    const ready = new Set(selectedOrders.filter((order) => order.status === 'paid').map((order) => order.id));
    setSelected(new Set());

    if (ready.size === 0) {
      notices.add({ title: 'Nothing to fulfil', description: 'Only paid orders can be fulfilled.', tone: 'error' }, { timeout: 4000 });
      return;
    }

    changeOrders((order) => ({ ...order, status: 'fulfilled' }), ready);
    notices.add({
      title: `${plural(ready.size, 'order')} marked fulfilled`,
      tone: 'success',
      action: { label: 'Undo', onAction: () => changeOrders((order) => (order.status === 'fulfilled' ? { ...order, status: 'paid' } : order), ready) },
    }, { timeout: 6000 });
  };

  const setFlag = (flagged: boolean) => {
    const previous = new Map(selectedOrders.map((order) => [order.id, order.flagged]));
    const ids = new Set(previous.keys());
    changeOrders((order) => ({ ...order, flagged }), ids);
    setSelected(new Set());
    notices.add({
      title: flagged ? `${plural(ids.size, 'order')} flagged` : `Flag removed from ${plural(ids.size, 'order')}`,
      tone: 'success',
      action: { label: 'Undo', onAction: () => changeOrders((order) => ({ ...order, flagged: previous.get(order.id) ?? order.flagged }), ids) },
    }, { timeout: 6000 });
  };

  const toggleFlag = (id: string) => {
    changeOrders((order) => ({ ...order, flagged: !order.flagged }), new Set([id]));
  };

  const refunded = (id: string, amount: number) => {
    changeOrders((order) => {
      const total = Math.round((order.refunded + amount) * 100) / 100;
      return { ...order, refunded: total, status: total >= order.total ? 'refunded' : order.status };
    }, new Set([id]));
  };

  const openDetails = (order: Order) => onChangeOrder(order.id);

  const addTestOrder = () => {
    update((current) => [createSampleOrder(10001 + current.length), ...current]);
  };

  let tableEmpty = (
    <EmptyState
      icon={<ShoppingBagIcon />}
      title='No orders yet'
      description='Orders from every channel land here as soon as customers pay.'
      action={<Button size='sm' onClick={addTestOrder}>Create a test order</Button>}
    />
  );
  if (filtered) {
    tableEmpty = (
      <EmptyState
        icon={<SearchXIcon />}
        title='No orders match'
        description='Try another status or a wider date range.'
        action={<Button size='sm' variant='secondary' appearance='ghost' onClick={() => changeFilters(emptyFilters)}>Clear filters</Button>}
      />
    );
  }

  let summary = 'Loading orders…';
  if (visible !== null) summary = `${plural(visible.length, 'order')} · by ${sortLabels[sort.key]}, ${sort.direction === 'ascending' ? 'ascending' : 'descending'}`;

  return (
    <div className='dataConsolePage'>
      <PageHeader title='Orders' description='Review, fulfil and refund orders from all channels.' />
      <div className='dataConsoleFilters' role='search' aria-label='Filter orders'>
        <TextField size='sm' className='dataConsoleFilterSearch'>
          <Icon size='sm' aria-hidden className='dataConsoleFieldIcon'><SearchIcon /></Icon>
          <TextFieldInput
            type='search'
            aria-label='Search orders'
            placeholder='Order, customer or email'
            value={filters.query}
            onChange={(event) => changeFilters({ query: event.currentTarget.value })}
          />
        </TextField>
        <SelectField<StatusFilter>
          label='Status'
          value={filters.status}
          onChangeValue={(status) => changeFilters({ status: status ?? 'all' })}
          className='dataConsoleFilterStatus'
        >
          {statusOptions.map((option) => <SelectOption key={option.value} value={option.value}>{option.label}</SelectOption>)}
        </SelectField>
        <div className='dataConsoleFilterRange'>
          <DateRangeInput label='Placed between' placeholder='Placed between' value={filters.range} onChangeValue={(range) => changeFilters({ range })} />
        </div>
        <CheckboxField checked={filters.flagged} onChange={(event) => changeFilters({ flagged: event.currentTarget.checked })}>
          <Text textStyle='body-sm'>Only flagged</Text>
        </CheckboxField>
      </div>

      {state.status === 'error' && <ErrorState title='Orders could not be loaded' message={state.message} onRetry={retry} />}

      {state.status !== 'error' && (
        <div className='dataConsolePanel dataConsoleOrdersPanel'>
          <div className='dataConsolePanelBar' data-selecting={selected.size > 0 || undefined}>
            {selected.size === 0 && <Text textStyle='body-sm' className='dataConsoleMuted dataConsoleTruncate'>{summary}</Text>}
            {selected.size > 0 && (
              <div role='group' aria-label='Bulk actions' className='dataConsoleBulk'>
                <Text textStyle='label' className='dataConsoleNumeric dataConsoleNoWrap'>{count.format(selected.size)} selected</Text>
                <Separator orientation='vertical' className='dataConsoleToolbarSeparator' />
                <Button size='sm' variant='secondary' appearance='ghost' onClick={markFulfilled}>
                  <Icon size='sm'><PackageCheckIcon /></Icon>
                  Mark fulfilled
                </Button>
                <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setFlag(true)}>
                  <Icon size='sm'><FlagIcon /></Icon>
                  Flag
                </Button>
                <Menu size='sm' placement='bottom-end'>
                  <MenuTrigger asChild>
                    <Button square size='sm' variant='secondary' appearance='transparent' aria-label='More bulk actions'>
                      <Icon size='sm'><EllipsisIcon /></Icon>
                    </Button>
                  </MenuTrigger>
                  <MenuContent aria-label='More bulk actions'>
                    <MenuItem onClick={() => setFlag(false)}>Remove flag</MenuItem>
                    <MenuItem onClick={() => notices.add({ title: `${plural(selected.size, 'order')} copied as CSV`, tone: 'success' }, { timeout: 4000 })}>Copy as CSV</MenuItem>
                  </MenuContent>
                </Menu>
                <Button size='sm' variant='secondary' appearance='transparent' className='dataConsoleBulkClear' onClick={() => setSelected(new Set())}>Clear</Button>
              </div>
            )}
          </div>
          <OrdersTable
            orders={pageOrders}
            sort={sort}
            selected={selected}
            empty={tableEmpty}
            onSort={sortBy}
            onSelect={select}
            onOpen={openDetails}
          />
          {visible !== null && visible.length > 0 && (
            <Pager
              label='Order pages'
              page={page}
              pageSize={pageSize}
              total={visible.length}
              onChangePage={setPage}
              onChangePageSize={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          )}
        </div>
      )}

      <OrderDetails
        order={details}
        open={detailsOpen}
        layout={layout}
        api={api}
        notices={notices}
        container={container}
        onChangeOpen={(open) => {
          if (!open) onChangeOrder(null);
        }}
        onRefunded={refunded}
        onToggleFlag={toggleFlag}
      />
    </div>
  );
}
