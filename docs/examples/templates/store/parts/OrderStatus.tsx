import { Badge, Icon, Progress, ProgressTrack, Text } from '@vega-ui/react';
import { CheckIcon } from '@vega-ui/icons';
import { addWorkingDays, fromIsoDate, type Order, type OrderStatus } from '../data';
import { formatWeekdayDate } from '../format';

const STATUS: Record<OrderStatus, { label: string, variant: string }> = {
  processing: { label: 'Processing', variant: 'info' },
  shipped: { label: 'On the way', variant: 'warning' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'error' },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={STATUS[status].variant} className='storeNoShrink'>{STATUS[status].label}</Badge>;
}

const TRACKING = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];

const stepDate = (order: Order, index: number) => {
  const placed = new Date(order.placedAt);
  if (index === TRACKING.length - 1 && order.deliveryDate !== '') return fromIsoDate(order.deliveryDate);
  return addWorkingDays(placed, index);
};

export function Tracking({ order, labelId }: { order: Order, labelId: string }) {
  const reached = order.trackingStep;

  return (
    <div className='storeTracking'>
      <Progress size='sm' value={(reached / (TRACKING.length - 1)) * 100} aria-labelledby={labelId} aria-valuetext={TRACKING[reached]}>
        <ProgressTrack />
      </Progress>
      <ol className='storeTrackingSteps'>
        {TRACKING.map((name, index) => {
          const done = index <= reached;
          const prefix = done ? '' : 'Est. ';

          return (
            <li key={name} className='storeTrackingStep' data-done={done ? '' : undefined} aria-current={index === reached ? 'step' : undefined}>
              <span className='storeTrackingMark' aria-hidden>
                {done && <Icon size='4xs'><CheckIcon strokeWidth={3.5} /></Icon>}
              </span>
              <span className='storeTrackingText'>
                <Text textStyle='label' className={done ? undefined : 'storeMuted'}>{name}</Text>
                <Text textStyle='caption' className='storeMuted storeTabular'>{`${prefix}${formatWeekdayDate(stepDate(order, index))}`}</Text>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
