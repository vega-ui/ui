import { useId, useState } from 'react';
import { Button, Card, Heading, Icon, Skeleton, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vega-ui/react';
import { CheckIcon, CircleCheckIcon, CopyIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import type { Order } from '../data';
import { formatIsoDate } from '../format';
import { useRequest } from '../hooks/useRequest';
import { OrderLines } from '../parts/OrderLines';
import { LoadError } from '../parts/StateViews';
import { Totals } from '../parts/Totals';

function Confirmation({ order }: { order: Order }) {
  const id = useId();
  const { navigate } = useStore();
  const [copied, setCopied] = useState(false);
  const deliveryText = order.deliveryDate === '' ? `${order.method} delivery` : `${order.method} delivery on ${formatIsoDate(order.deliveryDate)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order.number);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className='storePage'>
      <div className='storeConfirm'>
        <span className='storeConfirmIcon' aria-hidden><Icon size='lg'><CircleCheckIcon /></Icon></span>
        <div className='storeConfirmHead'>
          <Heading id={`${id}-title`} as='h1' textStyle='heading-sm'>Thank you, your order is placed</Heading>
          <Text textStyle='body' className='storeMuted storeBreakAnywhere'>{`We sent the receipt to ${order.email}.`}</Text>
        </div>
        <div className='storeOrderNumber'>
          <Text textStyle='body-sm' className='storeMuted'>Order number</Text>
          <Text textStyle='label-lg' className='storeAmount'>{order.number}</Text>
          <Tooltip onChangeOpen={(open) => {
            if (!open) setCopied(false);
          }}>
            <TooltipTrigger asChild>
              <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Copy order number' onClick={copy}>
                <Icon size='xs'>{copied ? <CheckIcon /> : <CopyIcon />}</Icon>
              </Button>
            </TooltipTrigger>
            <TooltipContent><Text textStyle='body-sm' role='status'>{copied ? 'Copied' : 'Copy order number'}</Text></TooltipContent>
          </Tooltip>
        </div>
        <Card size='sm' className='storeConfirmCard' aria-labelledby={`${id}-summary`}>
          <Heading id={`${id}-summary`} as='h2' textStyle='title-sm'>Summary</Heading>
          <dl className='storeFacts'>
            <div>
              <dt><Text textStyle='caption' className='storeMuted'>Delivery</Text></dt>
              <dd><Text textStyle='body-sm'>{deliveryText}</Text></dd>
            </div>
            <div>
              <dt><Text textStyle='caption' className='storeMuted'>Ship to</Text></dt>
              <dd><Text textStyle='body-sm' className='storeBreakAnywhere'>{`${order.address.name}, ${order.address.line1}, ${order.address.city} ${order.address.postal}, ${order.address.country}`}</Text></dd>
            </div>
          </dl>
          <OrderLines lines={order.lines} />
          <Totals subtotal={order.subtotal} discount={order.discount} shipping={order.shipping} />
        </Card>
        <div className='storeConfirmActions'>
          <Button size='sm' onClick={() => navigate({ page: 'order', orderId: order.id })}>Track order</Button>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => navigate({ page: 'shop' })}>Continue shopping</Button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmationPage({ orderId }: { orderId: string }) {
  const { api } = useStore();
  const request = useRequest(orderId, () => api.getOrder(orderId));

  if (request.status === 'error') {
    return (
      <div className='storePage'>
        <LoadError title='This order didn’t load' description='Your order is placed. Try again to see the receipt.' onRetry={request.retry} />
      </div>
    );
  }

  if (!request.data) {
    return (
      <div className='storePage' aria-label='Loading order'>
        <div className='storeConfirm' aria-hidden>
          <Heading as='h1' textStyle='heading-sm'><Skeleton>Thank you, your order is placed</Skeleton></Heading>
          <Skeleton asChild><span className='storeSkeletonBlock storeSkeletonTall' /></Skeleton>
        </div>
      </div>
    );
  }

  return <Confirmation order={request.data} />;
}
