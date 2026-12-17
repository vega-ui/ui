import { Text } from '@vega-ui/react';
import { formatMoney } from '../format';

interface TotalsProps {
  subtotal: number
  discount: number
  shipping: number | null
  promoLabel?: string
}

export function Totals({ subtotal, discount, shipping, promoLabel }: TotalsProps) {
  const total = subtotal - discount + (shipping ?? 0);
  let shippingText = 'At checkout';
  if (shipping === 0) shippingText = 'Free';
  if (shipping !== null && shipping > 0) shippingText = formatMoney(shipping);

  return (
    <dl className='storeTotals'>
      <div className='storeTotalsRow'>
        <dt><Text textStyle='body-sm' className='storeMuted'>Subtotal</Text></dt>
        <dd><Text textStyle='body-sm' className='storeAmount'>{formatMoney(subtotal)}</Text></dd>
      </div>
      {discount > 0 && (
        <div className='storeTotalsRow'>
          <dt><Text textStyle='body-sm' className='storeMuted storeTruncate'>{promoLabel ?? 'Discount'}</Text></dt>
          <dd><Text textStyle='body-sm' dir='ltr' className='storeAmount storeSaving'>{`−${formatMoney(discount)}`}</Text></dd>
        </div>
      )}
      <div className='storeTotalsRow'>
        <dt><Text textStyle='body-sm' className='storeMuted'>Shipping</Text></dt>
        <dd><Text textStyle='body-sm' className='storeAmount'>{shippingText}</Text></dd>
      </div>
      <div className='storeTotalsRow storeTotalsGrand'>
        <dt><Text textStyle='label-lg'>Total</Text></dt>
        <dd><Text textStyle='label-lg' className='storeAmount'>{formatMoney(total)}</Text></dd>
      </div>
    </dl>
  );
}
