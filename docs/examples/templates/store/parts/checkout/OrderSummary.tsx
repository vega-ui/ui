import { useId } from 'react';
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Heading, Icon, Text } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { linePrice, type CartLine, type Promo } from '../../data';
import { cartCount, formatMoney, lineDetail, pluralize } from '../../format';
import { ProductImage } from '../ProductImage';
import { Totals } from '../Totals';

interface SummaryProps {
  lines: CartLine[]
  subtotal: number
  discount: number
  shipping: number
  promo: Promo | null
}

function SummaryLines({ lines }: { lines: CartLine[] }) {
  return (
    <ul className='storeSummaryLines' aria-label='Items'>
      {lines.map((line) => (
        <li key={line.id} className='storeSummaryLine'>
          <ProductImage photo={line.color.photos[0]} category={line.product.category} alt='' className='storeSummaryThumb' />
          <span className='storeSummaryText'>
            <Text textStyle='label' className='storeClamp'>{line.product.name}</Text>
            <Text textStyle='caption' className='storeMuted storeTruncate'>{`${lineDetail(line.color.name, line.option.label, line.care)} · Qty ${line.quantity}`}</Text>
          </span>
          <Text textStyle='body-sm' className='storeAmount'>{formatMoney(linePrice(line) * line.quantity)}</Text>
        </li>
      ))}
    </ul>
  );
}

export function OrderSummary({ lines, subtotal, discount, shipping, promo }: SummaryProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className='storeSummaryCard'>
      <Heading id={titleId} as='h2' textStyle='title-sm'>{`Order summary · ${pluralize(cartCount(lines), 'item', 'items')}`}</Heading>
      <div className='storeSummaryScroll'>
        <SummaryLines lines={lines} />
      </div>
      <Totals subtotal={subtotal} discount={discount} shipping={shipping} promoLabel={promo ? `Promo ${promo.code}` : undefined} />
    </section>
  );
}

export function OrderSummaryCollapsible({ lines, subtotal, discount, shipping, promo }: SummaryProps) {
  const total = subtotal - discount + shipping;

  return (
    <div className='storeSummaryMobile'>
      <Collapsible>
        <CollapsibleTrigger asChild>
          <Button size='sm' variant='secondary' appearance='transparent' className='storeSummaryToggle'>
            <span>{`Order summary · ${pluralize(cartCount(lines), 'item', 'items')}`}</span>
            <span className='storeSummaryToggleEnd'>
              <span className='storeAmount'>{formatMoney(total)}</span>
              <Icon size='xs' className='storeSummaryChevron'><ChevronDownIcon /></Icon>
            </span>
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className='storeSummaryMobileBody'>
            <SummaryLines lines={lines} />
            <Totals subtotal={subtotal} discount={discount} shipping={shipping} promoLabel={promo ? `Promo ${promo.code}` : undefined} />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
