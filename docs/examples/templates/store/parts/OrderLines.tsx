import { Link, Text } from '@vega-ui/react';
import type { OrderLine } from '../data';
import { formatMoney, lineDetail } from '../format';
import { AppLink } from './AppLink';
import { ProductImage } from './ProductImage';

export function OrderLines({ lines }: { lines: OrderLine[] }) {
  return (
    <ul className='storeOrderLines' aria-label='Items'>
      {lines.map((line) => (
        <li key={line.id} className='storeOrderLine'>
          <ProductImage photo={line.photo} category={line.product.category} alt='' className='storeOrderThumb' />
          <span className='storeOrderLineText'>
            <Link asChild className='storeClamp'>
              <AppLink to={{ page: 'product', productId: line.product.id }}>{line.product.name}</AppLink>
            </Link>
            <Text textStyle='caption' className='storeMuted storeTruncate'>{`${lineDetail(line.colorName, line.optionLabel, line.care)} · Qty ${line.quantity}`}</Text>
          </span>
          <Text textStyle='body-sm' className='storeAmount'>{formatMoney(line.price * line.quantity)}</Text>
        </li>
      ))}
    </ul>
  );
}
