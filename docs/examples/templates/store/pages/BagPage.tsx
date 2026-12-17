import { useId } from 'react';
import { Button, Heading, Icon, Skeleton, Text } from '@vega-ui/react';
import { PlusIcon, ShoppingBagIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { firstPhoto, FREE_SHIPPING_FROM, type Product } from '../data';
import { cartSubtotal, discountFor, formatMoney, formatPrice, formatWholeMoney } from '../format';
import { CartLineRow } from '../parts/CartLineRow';
import { ProductImage } from '../parts/ProductImage';
import { PromoCode } from '../parts/PromoCode';
import { EmptyState, LoadError } from '../parts/StateViews';
import { Totals } from '../parts/Totals';

function BagSkeleton() {
  return (
    <ul className='storeLines' aria-label='Loading bag'>
      {[0, 1].map((index) => (
        <li key={index} className='storeLine' aria-hidden>
          <Skeleton asChild><span className='storeLineThumb' /></Skeleton>
          <div className='storeLineInfo'>
            <Text textStyle='title'><Skeleton>Product name in the bag</Skeleton></Text>
            <Text textStyle='body-sm'><Skeleton>Finish · Option</Skeleton></Text>
            <Skeleton asChild><span className='storeSkeletonField' /></Skeleton>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Upsell({ products }: { products: Product[] }) {
  const titleId = useId();
  const { addToCart } = useStore();
  if (products.length === 0) return null;

  return (
    <section aria-labelledby={titleId} className='storeUpsell'>
      <Heading id={titleId} as='h2' textStyle='title-sm'>Pairs well with your bag.</Heading>
      <ul className='storeUpsellList'>
        {products.map((product) => (
          <li key={product.id} className='storeUpsellItem'>
            <ProductImage photo={firstPhoto(product)} category={product.category} alt='' className='storeUpsellThumb' />
            <span className='storeUpsellText'>
              <Text textStyle='label' className='storeTruncate'>{product.name}</Text>
              <Text textStyle='caption' className='storeMuted storeAmount'>{formatPrice(product.price)}</Text>
            </span>
            <Button
              square
              size='sm'
              variant='secondary'
              appearance='ghost'
              aria-label={`Add ${product.name}`}
              onClick={() => addToCart({ product, color: product.colors[0], option: product.options[0], care: false, quantity: 1 })}
            >
              <Icon size='xs'><PlusIcon strokeWidth={2.5} /></Icon>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BagPage() {
  const id = useId();
  const { api, lines, linesStatus, retryLines, changeLines, promo, navigate } = useStore();
  const subtotal = cartSubtotal(lines);
  const discount = discountFor(subtotal, promo);
  const freeShipping = subtotal - discount >= FREE_SHIPPING_FROM;
  const inBag = new Set(lines.map((line) => line.product.id));
  const upsell = api.accessories().filter((product) => !inBag.has(product.id)).slice(0, 3);
  const checkOut = () => navigate({ page: 'checkout', step: 1 });

  const changeQuantity = (lineId: string, quantity: number) => {
    changeLines(lines.map((line) => (line.id === lineId ? { ...line, quantity } : line)));
  };

  const remove = (lineId: string) => changeLines(lines.filter((line) => line.id !== lineId));

  if (linesStatus === 'error' && lines.length === 0) {
    return (
      <div className='storeContainer storePagePad storeBag'>
        <LoadError title='Your bag didn’t load' description='The items are safe. Try again in a moment.' onRetry={retryLines} />
      </div>
    );
  }

  if (linesStatus === 'loading' && lines.length === 0) {
    return (
      <div className='storeContainer storePagePad storeBag'>
        <div className='storeBagHead' aria-hidden>
          <Text textStyle='display'><Skeleton>Your bag total</Skeleton></Text>
        </div>
        <BagSkeleton />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className='storeContainer storePagePad storeBag'>
        <EmptyState icon={<ShoppingBagIcon />} title='Your bag is empty.' description='Add something you like and it will wait for you here.'>
          <Button size='sm' onClick={() => navigate({ page: 'shop' })}>Continue shopping</Button>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className='storeContainer storePagePad storeBag'>
      <header className='storeBagHead'>
        <Heading id={`${id}-title`} as='h1' textStyle='display' className='storeHeadline'>
          {'Your bag total is '}
          <span className='storeAmount'>{formatMoney(subtotal - discount)}</span>
          .
        </Heading>
        <Text textStyle='body' className='storeMuted'>
          {freeShipping ? 'Free delivery and free returns.' : `Free delivery on orders over ${formatWholeMoney(FREE_SHIPPING_FROM)}. Free returns.`}
        </Text>
        <Button size='md' className='storeBagCheckout' onClick={checkOut}>Check out</Button>
      </header>
      <ul className='storeLines' aria-labelledby={`${id}-title`}>
        {lines.map((line) => (
          <CartLineRow
            key={line.id}
            line={line}
            onChangeQuantity={(quantity) => changeQuantity(line.id, quantity)}
            onRemove={() => remove(line.id)}
          />
        ))}
      </ul>
      <div className='storeBagSummary'>
        <div className='storeBagSide'>
          <Upsell products={upsell} />
        </div>
        <div className='storeBagTotals'>
          <PromoCode />
          <Totals subtotal={subtotal} discount={discount} shipping={freeShipping ? 0 : null} promoLabel={promo ? `Promo ${promo.code}` : undefined} />
          <Button size='md' className='storeWide' onClick={checkOut}>Check out</Button>
        </div>
      </div>
    </div>
  );
}
