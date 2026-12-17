import { useId } from 'react';
import { Button, Heading, Icon, Skeleton, Text } from '@vega-ui/react';
import { PlusIcon } from '@vega-ui/icons';
import { useStore } from '../../context';
import { firstPhoto, type Product } from '../../data';
import { useRequest } from '../../hooks/useRequest';
import { formatPrice } from '../../format';
import { AppLink } from '../AppLink';
import { ProductCard, ProductCardSkeleton } from '../ProductCard';
import { ProductImage } from '../ProductImage';
import { LoadError } from '../StateViews';

function Accessory({ product }: { product: Product }) {
  const { addToCart } = useStore();

  return (
    <li className='storeAccessory'>
      <ProductImage photo={firstPhoto(product)} category={product.category} alt='' className='storeAccessoryThumb' />
      <span className='storeAccessoryText'>
        <AppLink to={{ page: 'product', productId: product.id, preview: product }} className='storeAccessoryLink'>
          <Text textStyle='label' className='storeTruncate'>{product.name}</Text>
        </AppLink>
        <Text textStyle='caption' className='storeMuted storeAmount'>{formatPrice(product.price)}</Text>
      </span>
      <Button
        square
        size='sm'
        variant='secondary'
        appearance='ghost'
        aria-label={`Add ${product.name} to cart`}
        onClick={() => addToCart({ product, color: product.colors[0], option: product.options[0], care: false, quantity: 1 })}
      >
        <Icon size='xs'><PlusIcon strokeWidth={2.5} /></Icon>
      </Button>
    </li>
  );
}

export function Recommendations({ productId }: { productId: string }) {
  const id = useId();
  const { api } = useStore();
  const request = useRequest(`recommendations-${productId}`, () => api.getRecommendations(productId));
  const data = request.data;

  if (request.status === 'error' && !data) {
    return <LoadError title='Recommendations didn’t load' description='Everything else on the page works.' onRetry={request.retry} />;
  }

  return (
    <>
      <section aria-labelledby={`${id}-works`} className='storeSection storeReveal'>
        <div className='storeSectionHead'>
          <Heading id={`${id}-works`} as='h2' textStyle='title-lg'>Works with</Heading>
          <Text textStyle='body-sm' className='storeMuted'>Chargers and cables we test with every device.</Text>
        </div>
        {data ? (
          <ul className='storeAccessories'>
            {data.accessories.map((product) => <Accessory key={product.id} product={product} />)}
          </ul>
        ) : (
          <ul className='storeAccessories' aria-hidden>
            {[0, 1, 2, 3].map((index) => (
              <li key={index} className='storeAccessory'>
                <Skeleton asChild><span className='storeAccessoryThumb' /></Skeleton>
                <span className='storeAccessoryText'>
                  <Text textStyle='label'><Skeleton>Accessory name</Skeleton></Text>
                  <Text textStyle='caption'><Skeleton>$00</Skeleton></Text>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby={`${id}-similar`} className='storeSection storeReveal'>
        <div className='storeSectionHead'>
          <Heading id={`${id}-similar`} as='h2' textStyle='title-lg'>Complete the setup</Heading>
        </div>
        <ul className='storeGrid storeGridFour'>
          {data
            ? data.similar.map((product, index) => <li key={product.id}><ProductCard product={product} index={index} /></li>)
            : [0, 1, 2, 3].map((index) => <li key={index}><ProductCardSkeleton /></li>)}
        </ul>
      </section>
    </>
  );
}
