import { useId, useState } from 'react';
import { Button, Heading, Text } from '@vega-ui/react';
import { HeartIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { formatCount, pluralize } from '../format';
import { ProductCard, ProductCardSkeleton } from '../parts/ProductCard';
import { EmptyState, LoadError } from '../parts/StateViews';

const PAGE = 24;

export function WishlistPage() {
  const id = useId();
  const { api, favourites, favouritesStatus, retryFavourites, navigate } = useStore();
  const [shown, setShown] = useState(PAGE);
  const products = api.findProducts(favourites);

  let content;
  if (favouritesStatus === 'error' && products.length === 0) {
    content = <LoadError title='Saved items didn’t load' description='Check your connection and try again.' onRetry={retryFavourites} />;
  } else if (favouritesStatus === 'loading' && products.length === 0) {
    content = (
      <ul className='storeGrid storeGridFour' aria-label='Loading saved items'>
        {[0, 1, 2, 3].map((index) => <li key={index}><ProductCardSkeleton /></li>)}
      </ul>
    );
  } else if (products.length === 0) {
    content = (
      <EmptyState icon={<HeartIcon />} title='Nothing saved yet' description='Tap the heart next to Add to Bag to keep a product here for later.'>
        <Button size='sm' onClick={() => navigate({ page: 'shop' })}>Browse products</Button>
      </EmptyState>
    );
  } else {
    content = (
      <ul className='storeGrid storeGridFour'>
        {products.slice(0, shown).map((product, index) => <li key={product.id}><ProductCard product={product} index={index % PAGE} /></li>)}
      </ul>
    );
  }

  return (
    <div className='storeContainer storePagePad'>
      <div className='storePageHead'>
        <Heading id={`${id}-title`} as='h1' textStyle='heading'>Saved</Heading>
        <Text textStyle='body-sm' className='storeMuted storeAmount' role='status'>
          {favouritesStatus === 'ready' || products.length > 0 ? pluralize(products.length, 'item', 'items') : 'Loading…'}
        </Text>
      </div>
      {content}
      {products.length > shown && (
        <div className='storeShowMoreRow'>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setShown(shown + PAGE)}>
            {`Show ${formatCount(Math.min(PAGE, products.length - shown))} more`}
          </Button>
          <Text textStyle='body-sm' className='storeMuted storeAmount'>{`${formatCount(shown)} of ${formatCount(products.length)}`}</Text>
        </div>
      )}
    </div>
  );
}
