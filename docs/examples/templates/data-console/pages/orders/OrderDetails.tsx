import { useId, type ReactNode } from 'react';
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  Heading,
  Icon,
  Separator,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHandle,
  Text,
} from '@vega-ui/react';
import { FlagIcon, FlagOffIcon } from '@vega-ui/icons';
import { getOrderTimeline, type Api, type Order } from '../../data';
import { dateTime, money } from '../../format';
import { CloseButton } from '../../parts/CloseButton';
import type { Notices } from '../../parts/notices';
import type { Layout } from '../../parts/useLayout';
import { OrderStatusLabel } from './OrdersTable';
import { RefundDialog } from './RefundDialog';

interface DetailsBodyProps {
  order: Order
  titleId: string
  close: ReactNode
  api: Api
  notices: Notices
  container: HTMLElement | null
  compact: boolean
  onRefunded(orderId: string, amount: number): void
  onToggleFlag(orderId: string): void
}

function Section({ title, children }: { title: string, children: ReactNode }) {
  return (
    <section className='dataConsoleDetailsSection'>
      <Heading as='h3' textStyle='label' className='dataConsoleMuted'>{title}</Heading>
      {children}
    </section>
  );
}

function DetailsBody({ order, titleId, close, api, notices, container, compact, onRefunded, onToggleFlag }: DetailsBodyProps) {
  const timeline = getOrderTimeline(order);
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className='dataConsoleDetails'>
      <div className='dataConsoleDialogHeader'>
        <div className='dataConsoleCardTitle'>
          <div className='dataConsoleDetailsTitle'>
            <Heading id={titleId} as='h2' textStyle='title-sm'>Order #{order.number}</Heading>
            <OrderStatusLabel status={order.status} />
          </div>
          <Text textStyle='body-sm' className='dataConsoleMuted dataConsoleNumeric'>Placed {dateTime.format(new Date(order.date))}</Text>
        </div>
        {close}
      </div>

      <dl className='dataConsoleSummary'>
        <div>
          <dt><Text textStyle='caption' className='dataConsoleMuted'>Total</Text></dt>
          <dd><Text textStyle='title-sm' className='dataConsoleNumeric dataConsoleWrap'>{money.format(order.total)}</Text></dd>
        </div>
        <div>
          <dt><Text textStyle='caption' className='dataConsoleMuted'>Refunded</Text></dt>
          <dd><Text textStyle='title-sm' className='dataConsoleNumeric dataConsoleWrap'>{money.format(order.refunded)}</Text></dd>
        </div>
      </dl>

      <div className='dataConsoleDetailsActions'>
        <RefundDialog order={order} api={api} notices={notices} container={container} compact={compact} onRefunded={onRefunded} />
        <Button size='sm' variant='secondary' appearance='ghost' onClick={() => onToggleFlag(order.id)}>
          <Icon size='sm'>{order.flagged ? <FlagOffIcon /> : <FlagIcon />}</Icon>
          {order.flagged ? 'Remove flag' : 'Flag for review'}
        </Button>
      </div>

      <Separator />

      <Section title='Customer'>
        <div className='dataConsoleCellStack'>
          <Text textStyle='body-sm' className='dataConsoleWrap'>{order.customer}</Text>
          <Text textStyle='body-sm' className='dataConsoleMuted dataConsoleWrap'>{order.email}</Text>
        </div>
      </Section>

      <Section title='Items'>
        <ul className='dataConsoleItems'>
          {order.items.map((item, index) => (
            <li key={`${item.sku}-${index}`}>
              <div className='dataConsoleCellStack'>
                <Text textStyle='body-sm' className='dataConsoleClamp'>{item.name}</Text>
                <Text textStyle='caption' className='dataConsoleMuted dataConsoleNumeric'>{item.quantity} × {money.format(item.price)}</Text>
              </div>
              <Text textStyle='body-sm' className='dataConsoleNumeric dataConsoleNoWrap'>{money.format(item.price * item.quantity)}</Text>
            </li>
          ))}
          <li className='dataConsoleItemsTotal'>
            <Text textStyle='label'>Subtotal</Text>
            <Text textStyle='label' className='dataConsoleNumeric dataConsoleNoWrap'>{money.format(subtotal)}</Text>
          </li>
        </ul>
      </Section>

      <Section title='Timeline'>
        <ol className='dataConsoleTimeline'>
          {timeline.map((event) => (
            <li key={event.label} data-done={event.done || undefined}>
              <span aria-hidden='true' className='dataConsoleTimelineDot' />
              <div className='dataConsoleCellStack'>
                <Text textStyle='body-sm'>{event.label}</Text>
                <Text textStyle='caption' className='dataConsoleMuted dataConsoleNumeric'>
                  {event.done ? dateTime.format(new Date(event.date)) : 'Waiting'}
                </Text>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}

interface OrderDetailsProps {
  order: Order | null
  open: boolean
  layout: Layout
  api: Api
  notices: Notices
  container: HTMLElement | null
  onChangeOpen(open: boolean): void
  onRefunded(orderId: string, amount: number): void
  onToggleFlag(orderId: string): void
}

export function OrderDetails({ order, open, layout, api, notices, container, onChangeOpen, onRefunded, onToggleFlag }: OrderDetailsProps) {
  const titleId = useId();
  const compact = layout === 'mobile';
  const shared = { titleId, api, notices, container, compact, onRefunded, onToggleFlag };

  if (compact) {
    return (
      <Sheet open={open} onChangeOpen={onChangeOpen}>
        <SheetContent container={container} aria-labelledby={titleId} className='dataConsoleSheet'>
          <SheetHandle aria-label='Resize order details' />
          {order && <DetailsBody order={order} close={<SheetClose asChild><CloseButton label='Close order details' /></SheetClose>} {...shared} />}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Drawer open={open} onChangeOpen={onChangeOpen} position='end'>
      <DrawerContent container={container} aria-labelledby={titleId} className='dataConsoleDrawer'>
        {order && <DetailsBody order={order} close={<DrawerClose asChild><CloseButton label='Close order details' /></DrawerClose>} {...shared} />}
      </DrawerContent>
    </Drawer>
  );
}
