import { useId, useState } from 'react';
import { Button, Heading, Text } from '@vega-ui/react';
import { SearchXIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { CATEGORIES } from '../data';
import { formatCount, pluralize } from '../format';
import { useRequest } from '../hooks/useRequest';
import { ProductCard, ProductCardSkeleton } from '../parts/ProductCard';
import { EmptyState, LoadError } from '../parts/StateViews';

const PREVIEW_LIMIT = 12;

export function SearchPage({ text }: { text: string }) {
  const id = useId();
  const { api, navigate } = useStore();
  const [limit, setLimit] = useState(PREVIEW_LIMIT);
  const request = useRequest(`${text}:${limit}`, () => api.searchProducts(text, limit));
  const result = request.data;
  const loading = request.status === 'loading';

  const showAll = () => {
    if (!loading) setLimit(Infinity);
  };

  let content;
  if (request.status === 'error' && !result) {
    content = <LoadError title='Search didn’t load' description='Check your connection and try again.' onRetry={request.retry} />;
  } else if (!result) {
    content = (
      <ul className='storeGrid' aria-label='Loading results'>
        {[0, 1, 2, 3].map((index) => <li key={index}><ProductCardSkeleton /></li>)}
      </ul>
    );
  } else if (result.total === 0) {
    content = (
      <EmptyState icon={<SearchXIcon />} title={`Nothing found for “${text}”`} description='Check the spelling, try a product type, or browse a category.'>
        <div className='storeChips' role='group' aria-label='Categories'>
          {CATEGORIES.map((category) => (
            <Button key={category.id} size='sm' variant='secondary' appearance='ghost' onClick={() => navigate({ page: 'shop', category: category.id })}>
              {category.name}
            </Button>
          ))}
        </div>
      </EmptyState>
    );
  } else {
    content = (
      <>
        <ul className='storeGrid'>
          {result.products.map((product, index) => <li key={product.id}><ProductCard product={product} index={index % PREVIEW_LIMIT} /></li>)}
        </ul>
        {result.total > result.products.length && (
          <div className='storeShowMoreRow'>
            <Button size='sm' variant='secondary' appearance='ghost' aria-disabled={loading || undefined} onClick={showAll}>
              {`Show all ${formatCount(result.total)}`}
            </Button>
            <Text textStyle='body-sm' className='storeMuted storeAmount'>{`${formatCount(result.products.length)} of ${formatCount(result.total)}`}</Text>
          </div>
        )}
      </>
    );
  }

  return (
    <section aria-labelledby={id} className='storeContainer storeShop'>
      <header className='storeShopHead'>
        <Heading id={id} as='h1' textStyle='display' className='storeHeadline storeBreakAnywhere'>
          {`“${text}”.`}
          <span className='storeMuted'> Search results.</span>
        </Heading>
        <Text textStyle='body-sm' className='storeMuted storeAmount' role='status'>
          {result ? pluralize(result.total, 'product', 'products') : 'Searching…'}
        </Text>
      </header>
      {content}
    </section>
  );
}
