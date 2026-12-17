import { useRef, useState, type CSSProperties } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, Heading, Skeleton, Text } from '@vega-ui/react';
import { useStore } from '../context';
import { FINANCING_MONTHS, type Product } from '../data';
import { formatPrice, monthlyPrice } from '../format';
import { AppLink } from './AppLink';
import { MoreLink } from './MoreLink';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product
  index?: number
}

const NEW_DAYS = 21;

export const isNew = (product: Product) => product.addedDaysAgo < NEW_DAYS;

export const fromPrice = (product: Product) => {
  if (product.options.some((option) => option.priceDelta > 0)) return `From ${formatPrice(product.price)}`;
  return formatPrice(product.price);
};

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { navigate } = useStore();
  const mediaRef = useRef<HTMLDivElement>(null);
  const [colorValue, setColorValue] = useState(product.colors[0]?.value ?? '');
  const color = product.colors.find((item) => item.value === colorValue) ?? product.colors[0];
  const monthly = monthlyPrice(product.price);
  const soldOut = product.stock === 0;

  const buy = () => navigate({ page: 'product', productId: product.id, preview: product, buy: true }, mediaRef.current);

  return (
    <article className='storeCard' style={{ '--store-index': index } as CSSProperties}>
      <div ref={mediaRef} className='storeCardMedia'>
        <ProductImage key={color.photos[0]} photo={color.photos[0]} category={product.category} className='storeCardImage' />
      </div>
      <div className='storeCardBody'>
        <Text textStyle='label-sm' className='storeNew storeCardEyebrow'>{isNew(product) ? 'New' : ''}</Text>
        <Heading as='h3' textStyle='title' className='storeCardTitle'>
          <AppLink to={{ page: 'product', productId: product.id, preview: product }} morphRef={mediaRef} className='storeCardLink'>
            {product.name}
          </AppLink>
        </Heading>
        {product.tagline && <Text textStyle='body-sm' className='storeMuted storeClamp'>{product.tagline}</Text>}
        {product.colors.length > 1 && (
          <ColorSwatchPicker
            size='xs'
            aria-label={`${product.name} finishes`}
            value={color.value}
            className='storeCardSwatches'
            onChangeValue={setColorValue}
          >
            {product.colors.map((item) => <ColorSwatchPickerItem key={item.value} value={item.value} aria-label={item.name} />)}
          </ColorSwatchPicker>
        )}
        <div className='storeCardPrice'>
          <Text textStyle='label' className='storeAmount'>{fromPrice(product)}</Text>
          {product.oldPrice && <Text textStyle='body-sm' className='storeOldPrice'>{formatPrice(product.oldPrice)}</Text>}
        </div>
        {monthly && !soldOut && <Text textStyle='caption' className='storeMuted storeAmount'>{`or ${monthly} for ${FINANCING_MONTHS} mo.`}</Text>}
        {soldOut && <Text textStyle='caption' className='storeMuted'>Sold out, back soon</Text>}
        <div className='storeCardActions'>
          <Button size='sm' className='storeCardBuy' aria-label={`Buy ${product.name}`} onClick={buy}>Buy</Button>
          <MoreLink to={{ page: 'product', productId: product.id, preview: product }} morphRef={mediaRef} className='storeCardMore' aria-label={`Learn more about ${product.name}`}>
            Learn more
          </MoreLink>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className='storeCard' aria-hidden>
      <Skeleton asChild><div className='storeCardMedia' /></Skeleton>
      <div className='storeCardBody'>
        <Text textStyle='title'><Skeleton>Product name</Skeleton></Text>
        <Text textStyle='body-sm'><Skeleton>A short product tagline</Skeleton></Text>
        <Text textStyle='label'><Skeleton>From $000</Skeleton></Text>
        <Skeleton asChild><span className='storeSkeletonPill' /></Skeleton>
      </div>
    </div>
  );
}
