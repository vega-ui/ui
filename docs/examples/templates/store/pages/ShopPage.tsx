import { useId, useState } from 'react';
import { Button, Heading, Text, ToggleGroup, ToggleGroupToggle } from '@vega-ui/react';
import { PackageOpenIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { CATEGORIES, type CategoryId, type LineupGroup, type LineupLimits } from '../data';
import { categoryName, formatCount } from '../format';
import { useRequest } from '../hooks/useRequest';
import { CompareMatrix } from '../parts/CompareMatrix';
import { MoreLink } from '../parts/MoreLink';
import { ProductCard, ProductCardSkeleton } from '../parts/ProductCard';
import { EmptyState, LoadError } from '../parts/StateViews';

const PREVIEW_LIMIT = 12;

const MATRIX_LIMIT = 10;

export function CategoryChips({ category }: { category?: CategoryId }) {
  const { navigate } = useStore();

  const change = (next: string | null) => {
    if (next === null) return;
    const match = CATEGORIES.find((item) => item.id === next);
    navigate({ page: 'shop', category: match?.id });
  };

  return (
    <ToggleGroup size='sm' aria-label='Category' value={category ?? 'all'} className='storePills' onChangeValue={change}>
      <ToggleGroupToggle value='all'>All</ToggleGroupToggle>
      {CATEGORIES.map((item) => <ToggleGroupToggle key={item.id} value={item.id}>{item.name}</ToggleGroupToggle>)}
    </ToggleGroup>
  );
}

interface LineupProps {
  group: LineupGroup
  single: boolean
  loading: boolean
  onShowAll(): void
}

function Lineup({ group, single, loading, onShowAll }: LineupProps) {
  const id = useId();
  const name = categoryName(group.category);

  const showAll = () => {
    if (!loading) onShowAll();
  };

  return (
    <section aria-labelledby={id} className='storeContainer storeLineup'>
      <div className='storeLineupHead'>
        <Heading id={id} as='h2' textStyle={single ? 'heading-sm' : 'heading'} className='storeHeadline'>
          {single ? 'Every model.' : `${name}.`}
          {!single && <span className='storeMuted'>{` ${CATEGORIES.find((item) => item.id === group.category)?.blurb}.`}</span>}
        </Heading>
        {!single && <MoreLink to={{ page: 'shop', category: group.category }}>{`Compare ${name.toLocaleLowerCase()}`}</MoreLink>}
      </div>
      <ul className='storeGrid'>
        {group.products.map((product, index) => <li key={product.id}><ProductCard product={product} index={index % PREVIEW_LIMIT} /></li>)}
      </ul>
      {group.total > group.products.length && (
        <div className='storeShowMoreRow'>
          <Button size='sm' variant='secondary' appearance='ghost' aria-disabled={loading || undefined} onClick={showAll}>
            {`Show all ${formatCount(group.total)}`}
          </Button>
          <Text textStyle='body-sm' className='storeMuted storeAmount'>{`${formatCount(group.products.length)} of ${formatCount(group.total)}`}</Text>
        </div>
      )}
    </section>
  );
}

function LineupSkeleton() {
  return (
    <div className='storeContainer storeLineup' aria-label='Loading products'>
      <ul className='storeGrid'>
        {[0, 1, 2, 3].map((index) => <li key={index}><ProductCardSkeleton /></li>)}
      </ul>
    </div>
  );
}

export function ShopPage({ category }: { category?: CategoryId }) {
  const id = useId();
  const { api, navigate } = useStore();
  const [expanded, setExpanded] = useState<CategoryId[]>([]);
  const limits: LineupLimits = {};
  for (const item of CATEGORIES) {
    if (category && item.id !== category) continue;
    limits[item.id] = expanded.includes(item.id) ? Infinity : PREVIEW_LIMIT;
  }
  const request = useRequest(JSON.stringify(limits), () => api.getLineup(limits));
  const groups = request.data?.filter((group) => group.total > 0);
  const loading = request.status === 'loading';
  const current = CATEGORIES.find((item) => item.id === category);

  let content;
  if (request.status === 'error' && !groups) {
    content = <div className='storeContainer'><LoadError title='Products didn’t load' description='Check your connection and try again.' onRetry={request.retry} /></div>;
  } else if (!groups) {
    content = <LineupSkeleton />;
  } else if (groups.length === 0) {
    content = (
      <div className='storeContainer'>
        <EmptyState icon={<PackageOpenIcon />} title='The shelves are still empty' description='Our first collection launches soon. Join the list on the home page and we’ll email you the day it lands.'>
          <Button size='sm' onClick={() => navigate({ page: 'home' })}>Back to home</Button>
        </EmptyState>
      </div>
    );
  } else {
    content = (
      <>
        {request.status === 'error' && (
          <div className='storeContainer'><LoadError title='Couldn’t load more' description='Showing what we loaded before.' onRetry={request.retry} /></div>
        )}
        {groups.map((group) => (
          <Lineup
            key={group.category}
            group={group}
            single={Boolean(category)}
            loading={loading}
            onShowAll={() => setExpanded([...expanded, group.category])}
          />
        ))}
        {category && groups[0].products.length > 1 && <CompareMatrix products={groups[0].products.slice(0, MATRIX_LIMIT)} />}
      </>
    );
  }

  return (
    <div className='storeShop'>
      <header className='storeContainer storeShopHead'>
        <Heading id={id} as='h1' textStyle='display' className='storeHeadline'>
          {current ? `${current.name}.` : 'Shop all.'}
          <span className='storeMuted'>{current ? ` ${current.headline}` : ' Every device we make, in one place.'}</span>
        </Heading>
        <CategoryChips category={category} />
      </header>
      {content}
    </div>
  );
}
