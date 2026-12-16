import { useId, useState } from 'react';
import { Button, Heading, Icon, Skeleton, Table, TableBody, TableData, TableHead, TableHeading, TableRow, Text, VisuallyHidden } from '@vega-ui/react';
import { ChevronRightIcon, PackageIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import type { Order } from '../data';
import { formatCount, formatFullDate, formatMoney, pluralize } from '../format';
import { useRequest } from '../hooks/useRequest';
import { AppLink } from '../parts/AppLink';
import { StatusBadge } from '../parts/OrderStatus';
import { ProductImage } from '../parts/ProductImage';
import { EmptyState, LoadError } from '../parts/StateViews';

const PAGE = 20;

const itemCount = (order: Order) => order.lines.reduce((sum, line) => sum + line.quantity, 0);

function OrderRow({ order }: { order: Order }) {
  const { navigate } = useStore();

  return (
    <TableRow className='storeOrderRow' onClick={() => navigate({ page: 'order', orderId: order.id })}>
      <TableHeading scope='row' className='storeOrderCell'>
        <AppLink to={{ page: 'order', orderId: order.id }} className='storeOrderLink'>
          <Text textStyle='label' className='storeAmount'>{order.number}</Text>
        </AppLink>
        <Text textStyle='caption' className='storeMuted storeAmount storeOrderMeta'>{formatFullDate(new Date(order.placedAt))}</Text>
      </TableHeading>
      <TableData className='storeHideMobile storeAmount'>{formatFullDate(new Date(order.placedAt))}</TableData>
      <TableData className='storeHideMobile'>
        <span className='storeOrderItems'>
          <ProductImage photo={order.lines[0].photo} category={order.lines[0].product.category} alt='' className='storeOrderItemThumb' />
          <span className='storeOrderItemsText'>
            <Text textStyle='body-sm' className='storeTruncate'>{order.lines[0].product.name}</Text>
            {order.lines.length > 1 && <Text textStyle='caption' className='storeMuted'>{`and ${pluralize(order.lines.length - 1, 'more item', 'more items')}`}</Text>}
          </span>
        </span>
      </TableData>
      <TableData className='storeEnd storeAmount'>
        <Text textStyle='body-sm'>{formatMoney(order.total)}</Text>
        <Text textStyle='caption' className='storeMuted storeOrderMeta'>{pluralize(itemCount(order), 'item', 'items')}</Text>
      </TableData>
      <TableData><StatusBadge status={order.status} /></TableData>
      <TableData className='storeChevronCell' aria-hidden>
        <Icon size='xs' className='storeMuted storeDirectional'><ChevronRightIcon /></Icon>
      </TableData>
    </TableRow>
  );
}

function OrdersSkeleton() {
  return (
    <TableBody aria-hidden>
      {[0, 1, 2, 3, 4].map((index) => (
        <TableRow key={index}>
          <TableData><Skeleton>HD-000000</Skeleton></TableData>
          <TableData className='storeHideMobile'><Skeleton>Dec 12, 2026</Skeleton></TableData>
          <TableData className='storeHideMobile'><Skeleton>Product name and one more</Skeleton></TableData>
          <TableData className='storeEnd'><Skeleton>$000.00</Skeleton></TableData>
          <TableData><Skeleton>Delivered</Skeleton></TableData>
          <TableData className='storeChevronCell' />
        </TableRow>
      ))}
    </TableBody>
  );
}

export function OrdersPage() {
  const id = useId();
  const { api, navigate } = useStore();
  const request = useRequest('orders', api.getOrders);
  const [shown, setShown] = useState(PAGE);
  const orders = request.data;

  let content;
  if (request.status === 'error' && !orders) {
    content = <LoadError title='Your orders didn’t load' description='Check your connection and try again.' onRetry={request.retry} />;
  } else if (orders && orders.length === 0) {
    content = (
      <EmptyState icon={<PackageIcon />} title='No orders yet' description='When you buy something, you can follow the delivery here.'>
        <Button size='sm' onClick={() => navigate({ page: 'home' })}>Start shopping</Button>
      </EmptyState>
    );
  } else {
    content = (
      <div className='storeTableCard'>
        <Table className='storeOrdersTable' aria-labelledby={`${id}-title`}>
          <TableHead>
            <TableRow>
              <TableHeading scope='col'>Order</TableHeading>
              <TableHeading scope='col' className='storeHideMobile'>Date</TableHeading>
              <TableHeading scope='col' className='storeHideMobile'>Items</TableHeading>
              <TableHeading scope='col' className='storeEnd'>Total</TableHeading>
              <TableHeading scope='col'>Status</TableHeading>
              <TableHeading scope='col' className='storeChevronCell'><VisuallyHidden>Open</VisuallyHidden></TableHeading>
            </TableRow>
          </TableHead>
          {orders ? (
            <TableBody>
              {orders.slice(0, shown).map((order) => <OrderRow key={order.id} order={order} />)}
            </TableBody>
          ) : (
            <OrdersSkeleton />
          )}
        </Table>
      </div>
    );
  }

  return (
    <div className='storePage'>
      <div className='storeOrders'>
        <div className='storeOrdersHead'>
          <Heading id={`${id}-title`} as='h1' textStyle='heading-sm'>Orders</Heading>
          <Text textStyle='body-sm' className='storeMuted storeAmount'>
            {orders ? pluralize(orders.length, 'order', 'orders') : 'Loading orders…'}
          </Text>
        </div>
        {content}
        {orders && shown < orders.length && (
          <div className='storeShowMoreRow'>
            <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setShown(shown + PAGE)}>
              {`Show ${formatCount(Math.min(PAGE, orders.length - shown))} more`}
            </Button>
            <Text textStyle='body-sm' className='storeMuted storeAmount'>{`${formatCount(shown)} of ${formatCount(orders.length)}`}</Text>
          </div>
        )}
      </div>
    </div>
  );
}
