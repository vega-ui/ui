import type { MouseEvent, ReactNode } from 'react';
import {
  Button,
  Icon,
  Skeleton,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
  type TableHeadingProps,
} from '@vega-ui/react';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, FlagIcon } from '@vega-ui/icons';
import type { Order, OrderStatus } from '../../data';
import { count, dateTime, money } from '../../format';
import { CheckboxField } from '../../parts/fields';
import { Status, type Tone } from '../../parts/Status';

export type SortKey = 'number' | 'customer' | 'date' | 'total';

export type Direction = 'ascending' | 'descending';

export interface Sort {
  key: SortKey
  direction: Direction
}

const statuses: Record<OrderStatus, { label: string, tone: Tone }> = {
  pending: { label: 'Pending', tone: 'warning' },
  paid: { label: 'Paid', tone: 'active' },
  fulfilled: { label: 'Fulfilled', tone: 'positive' },
  refunded: { label: 'Refunded', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

export function OrderStatusLabel({ status }: { status: OrderStatus }) {
  return <Status tone={statuses[status].tone}>{statuses[status].label}</Status>;
}

interface SortHeadingProps extends TableHeadingProps {
  column: SortKey
  sort: Sort
  onSort(column: SortKey): void
}

function SortHeading({ column, sort, onSort, children, ...props }: SortHeadingProps) {
  const direction = sort.key === column ? sort.direction : undefined;
  let icon = <ArrowUpDownIcon />;
  if (direction === 'ascending') icon = <ArrowUpIcon />;
  if (direction === 'descending') icon = <ArrowDownIcon />;

  return (
    <TableHeading scope='col' aria-sort={direction} {...props}>
      <Button size='sm' variant='secondary' appearance='transparent' className='dataConsoleSortButton' data-sorted={direction !== undefined || undefined} onClick={() => onSort(column)}>
        {children}
        <Icon size='xs'>{icon}</Icon>
      </Button>
    </TableHeading>
  );
}

const placeholderRows = Array.from({ length: 8 }, (_, row) => row);

interface OrdersTableProps {
  orders: Order[] | null
  sort: Sort
  selected: Set<string>
  empty: ReactNode
  onSort(column: SortKey): void
  onSelect(ids: string[], selected: boolean): void
  onOpen(order: Order): void
}

export function OrdersTable({ orders, sort, selected, empty, onSort, onSelect, onOpen }: OrdersTableProps) {
  const pageIds = orders === null ? [] : orders.map((order) => order.id);
  const selectedOnPage = pageIds.filter((id) => selected.has(id)).length;
  const allSelected = pageIds.length > 0 && selectedOnPage === pageIds.length;

  const onRowClick = (event: MouseEvent<HTMLTableRowElement>, order: Order) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, label, input, a') !== null) return;

    onOpen(order);
  };

  return (
    <div className='dataConsoleTableScroll dataConsoleOrdersScroll' role='region' aria-label='Orders' tabIndex={0}>
      <Table className='dataConsoleTable dataConsoleOrders' aria-busy={orders === null || undefined}>
        <TableHead>
          <TableRow>
            <TableHeading scope='col' className='dataConsoleCheckColumn'>
              <CheckboxField
                aria-label='Select all orders on this page'
                checked={allSelected}
                indeterminate={selectedOnPage > 0 && !allSelected}
                disabled={pageIds.length === 0}
                onChange={(event) => onSelect(pageIds, event.currentTarget.checked)}
              />
            </TableHeading>
            <SortHeading column='number' sort={sort} onSort={onSort}>Order</SortHeading>
            <SortHeading column='customer' sort={sort} onSort={onSort}>Customer</SortHeading>
            <SortHeading column='date' sort={sort} onSort={onSort} className='dataConsoleHideNarrow'>Placed</SortHeading>
            <TableHeading scope='col'>Status</TableHeading>
            <TableHeading scope='col' className='dataConsoleEnd dataConsoleHideNarrow'>Items</TableHeading>
            <SortHeading column='total' sort={sort} onSort={onSort} className='dataConsoleEnd'>Total</SortHeading>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders === null && placeholderRows.map((row) => (
            <TableRow key={row}>
              <TableData className='dataConsoleCheckColumn'><Skeleton className='dataConsoleCheckSkeleton' /></TableData>
              <TableData><Skeleton>#10000</Skeleton></TableData>
              <TableData><div className='dataConsoleCellStack'><Skeleton>Customer name</Skeleton><Text textStyle='caption'><Skeleton>customer@example.com</Skeleton></Text></div></TableData>
              <TableData className='dataConsoleHideNarrow'><Skeleton>Dec 00, 0:00 PM</Skeleton></TableData>
              <TableData><Skeleton>Fulfilled</Skeleton></TableData>
              <TableData className='dataConsoleEnd dataConsoleHideNarrow'><Skeleton>0</Skeleton></TableData>
              <TableData className='dataConsoleEnd'><Skeleton>$000.00</Skeleton></TableData>
            </TableRow>
          ))}
          {orders !== null && orders.length === 0 && (
            <TableRow>
              <TableData colSpan={7}>{empty}</TableData>
            </TableRow>
          )}
          {orders !== null && orders.map((order) => {
            const checked = selected.has(order.id);
            const items = order.items.reduce((sum, item) => sum + item.quantity, 0);

            return (
              <TableRow key={order.id} data-selected={checked || undefined} className='dataConsoleOrderRow' onClick={(event) => onRowClick(event, order)}>
                <TableData className='dataConsoleCheckColumn'>
                  <CheckboxField
                    aria-label={`Select order ${order.number}`}
                    checked={checked}
                    onChange={(event) => onSelect([order.id], event.currentTarget.checked)}
                  />
                </TableData>
                <TableData>
                  <div className='dataConsoleOrderCell'>
                    <Button size='sm' variant='primary' appearance='transparent' className='dataConsoleOrderLink' onClick={() => onOpen(order)}>
                      #{order.number}
                    </Button>
                    {order.flagged && (
                      <span className='dataConsoleFlag'>
                        <Icon size='xs'><FlagIcon /></Icon>
                        <span className='dataConsoleVisuallyHidden'>Flagged</span>
                      </span>
                    )}
                  </div>
                </TableData>
                <TableData className='dataConsoleCustomerColumn'>
                  <div className='dataConsoleCellStack'>
                    <Text textStyle='body-sm' className='dataConsoleTruncate'>{order.customer}</Text>
                    <Text textStyle='caption' className='dataConsoleMuted dataConsoleTruncate'>{order.email}</Text>
                  </div>
                </TableData>
                <TableData className='dataConsoleNoWrap dataConsoleNumeric dataConsoleHideNarrow'>{dateTime.format(new Date(order.date))}</TableData>
                <TableData><OrderStatusLabel status={order.status} /></TableData>
                <TableData className='dataConsoleEnd dataConsoleNumeric dataConsoleHideNarrow'>{count.format(items)}</TableData>
                <TableData className='dataConsoleEnd dataConsoleNumeric dataConsoleNoWrap'>{money.format(order.total)}</TableData>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
