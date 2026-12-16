import { useId } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Card, Heading, Icon, Skeleton, Text } from '@vega-ui/react';
import { ChevronLeftIcon, InfoIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import type { Order } from '../data';
import { formatFullDate, formatIsoDate } from '../format';
import { useRequest } from '../hooks/useRequest';
import { OrderLines } from '../parts/OrderLines';
import { StatusBadge, Tracking } from '../parts/OrderStatus';
import { LoadError } from '../parts/StateViews';
import { Totals } from '../parts/Totals';

function OrderDetails({ order }: { order: Order }) {
  const id = useId();
  const { navigate } = useStore();
  const cancelled = order.status === 'cancelled';
  const address = [order.address.name, order.address.line1, order.address.line2, `${order.address.city} ${order.address.postal}`, order.address.country];
  const addressLines = address.filter((part) => part.trim() !== '');

  return (
    <>
      <div className='storeOrderHead'>
        <div className='storeOrderTitle'>
          <Heading as='h1' textStyle='heading-sm' className='storeAmount'>{`Order ${order.number}`}</Heading>
          <StatusBadge status={order.status} />
        </div>
        <Text textStyle='body-sm' className='storeMuted'>{`Placed on ${formatFullDate(new Date(order.placedAt))}`}</Text>
      </div>
      <div className='storeOrderGrid'>
        <div className='storeOrderMain'>
          <Card size='sm' className='storeOrderCard' aria-labelledby={`${id}-tracking`}>
            <Heading id={`${id}-tracking`} as='h2' textStyle='title-sm'>Delivery progress</Heading>
            {cancelled ? (
              <Alert variant='info'>
                <AlertIcon><InfoIcon /></AlertIcon>
                <AlertContent>
                  <Text>This order was cancelled</Text>
                  <Text textStyle='body-sm'>The refund reached your card. It can take up to 5 business days to show.</Text>
                </AlertContent>
              </Alert>
            ) : (
              <Tracking order={order} labelId={`${id}-tracking`} />
            )}
          </Card>
          <Card size='sm' className='storeOrderCard' aria-labelledby={`${id}-items`}>
            <Heading id={`${id}-items`} as='h2' textStyle='title-sm'>Items</Heading>
            <OrderLines lines={order.lines} />
          </Card>
        </div>
        <div className='storeOrderSide'>
          <Card size='sm' className='storeOrderCard' aria-labelledby={`${id}-delivery`}>
            <Heading id={`${id}-delivery`} as='h2' textStyle='title-sm'>Delivery</Heading>
            <dl className='storeFacts'>
              <div>
                <dt><Text textStyle='caption' className='storeMuted'>Method</Text></dt>
                <dd><Text textStyle='body-sm'>{order.deliveryDate === '' ? order.method : `${order.method}, ${formatIsoDate(order.deliveryDate)}`}</Text></dd>
              </div>
              <div>
                <dt><Text textStyle='caption' className='storeMuted'>Address</Text></dt>
                <dd>
                  {addressLines.map((part) => (
                    <Text key={part} textStyle='body-sm' className='storeBlock storeBreakAnywhere'>{part}</Text>
                  ))}
                </dd>
              </div>
              <div>
                <dt><Text textStyle='caption' className='storeMuted'>Receipt sent to</Text></dt>
                <dd><Text textStyle='body-sm' className='storeBreakAnywhere'>{order.email}</Text></dd>
              </div>
            </dl>
          </Card>
          <Card size='sm' className='storeOrderCard' aria-labelledby={`${id}-payment`}>
            <Heading id={`${id}-payment`} as='h2' textStyle='title-sm'>Payment</Heading>
            <Totals subtotal={order.subtotal} discount={order.discount} shipping={order.shipping} />
          </Card>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => navigate({ page: 'shop' })}>Buy again</Button>
        </div>
      </div>
    </>
  );
}

function OrderSkeleton() {
  return (
    <div aria-label='Loading order' className='storeOrderGrid'>
      <div className='storeOrderMain' aria-hidden>
        <Card size='sm' className='storeOrderCard'>
          <Heading as='h2' textStyle='title-sm'><Skeleton>Delivery progress</Skeleton></Heading>
          <Skeleton asChild><span className='storeSkeletonBar' /></Skeleton>
          <Text textStyle='body-sm'><Skeleton>Ordered · Packed · Shipped · Delivered</Skeleton></Text>
        </Card>
        <Card size='sm' className='storeOrderCard'>
          <Heading as='h2' textStyle='title-sm'><Skeleton>Items</Skeleton></Heading>
          <Text textStyle='body-sm'><Skeleton>Product name · Color · Size</Skeleton></Text>
          <Text textStyle='body-sm'><Skeleton>Product name · Color · Size</Skeleton></Text>
        </Card>
      </div>
      <div className='storeOrderSide' aria-hidden>
        <Card size='sm' className='storeOrderCard'>
          <Heading as='h2' textStyle='title-sm'><Skeleton>Delivery</Skeleton></Heading>
          <Text textStyle='body-sm'><Skeleton>24 Harbour Street, Portland</Skeleton></Text>
        </Card>
      </div>
    </div>
  );
}

export function OrderPage({ orderId }: { orderId: string }) {
  const { api, navigate } = useStore();
  const request = useRequest(orderId, () => api.getOrder(orderId));
  const order = request.data;

  let content;
  if (request.status === 'error' && !order) {
    content = <LoadError title='This order didn’t load' description='Check your connection and try again.' onRetry={request.retry} />;
  } else if (!order) {
    content = <OrderSkeleton />;
  } else {
    content = <OrderDetails order={order} />;
  }

  return (
    <div className='storePage'>
      <div className='storeOrder'>
        <Button size='sm' variant='secondary' appearance='transparent' className='storeBack' onClick={() => navigate({ page: 'orders' })}>
          <Icon size='xs' className='storeDirectional'><ChevronLeftIcon /></Icon>
          All orders
        </Button>
        {content}
      </div>
    </div>
  );
}
