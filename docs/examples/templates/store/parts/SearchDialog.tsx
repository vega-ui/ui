import { useId, useState, type FormEvent } from 'react';
import { Button, Icon, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { ArrowRightIcon, SearchIcon, SearchXIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { CATEGORIES, firstPhoto, type Product } from '../data';
import { categoryName, formatPrice } from '../format';
import { AppLink } from './AppLink';
import { CloseButton } from './CloseButton';
import { ProductImage } from './ProductImage';
import { ResponsiveDialog } from './ResponsiveDialog';

const POPULAR = ['Headphones', 'Keyboard', 'Display', 'Charger', 'Lens'];

function ResultRow({ product }: { product: Product }) {
  return (
    <li>
      <AppLink to={{ page: 'product', productId: product.id, preview: product }} className='storeResult'>
        <ProductImage photo={firstPhoto(product)} category={product.category} alt='' className='storeResultThumb' />
        <span className='storeResultText'>
          <Text textStyle='label' className='storeTruncate'>{product.name}</Text>
          <Text textStyle='caption' className='storeMuted storeTruncate'>{categoryName(product.category)}</Text>
        </span>
        <Text textStyle='body-sm' className='storeAmount'>{formatPrice(product.price)}</Text>
      </AppLink>
    </li>
  );
}

function TrendingTile({ product }: { product: Product }) {
  return (
    <li>
      <AppLink to={{ page: 'product', productId: product.id, preview: product }} className='storeTrend'>
        <ProductImage photo={firstPhoto(product)} category={product.category} alt='' className='storeTrendImage' />
        <Text textStyle='label' className='storeTruncate'>{product.name}</Text>
        <Text textStyle='caption' className='storeMuted storeAmount'>{formatPrice(product.price)}</Text>
      </AppLink>
    </li>
  );
}

interface SearchDialogProps {
  open: boolean
  onChangeOpen(open: boolean): void
}

export function SearchDialog({ open, onChangeOpen }: SearchDialogProps) {
  const id = useId();
  const { api, navigate } = useStore();
  const [text, setText] = useState('');
  const results = api.quickSearch(text);
  const trending = api.trending();
  const needle = text.trim().toLocaleLowerCase();
  const categories = needle === '' ? [] : CATEGORIES.filter((category) => category.name.toLocaleLowerCase().includes(needle));

  const search = (value: string) => {
    if (value.trim() === '') return;
    navigate({ page: 'search', text: value.trim() });
    setText('');
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    search(text);
  };

  let body;
  if (needle === '') {
    body = (
      <>
        <section aria-labelledby={`${id}-popular`} className='storeSearchSection'>
          <Text id={`${id}-popular`} textStyle='label-sm' className='storeEyebrow'>Popular searches</Text>
          <div className='storeChips'>
            {POPULAR.map((term) => (
              <Button key={term} size='sm' variant='secondary' appearance='ghost' onClick={() => setText(term)}>{term}</Button>
            ))}
          </div>
        </section>
        {trending.length > 0 && (
          <section aria-labelledby={`${id}-trending`} className='storeSearchSection'>
            <Text id={`${id}-trending`} textStyle='label-sm' className='storeEyebrow'>Trending now</Text>
            <ul className='storeTrends'>
              {trending.map((product) => <TrendingTile key={product.id} product={product} />)}
            </ul>
          </section>
        )}
      </>
    );
  } else if (results.length === 0 && categories.length === 0) {
    body = (
      <div className='storeSearchEmpty' role='status'>
        <Icon size='md' className='storeMuted'><SearchXIcon /></Icon>
        <Text textStyle='label'>{`No matches for “${text.trim()}”`}</Text>
        <Text textStyle='body-sm' className='storeMuted'>Try a product type, like headphones or charger.</Text>
      </div>
    );
  } else {
    body = (
      <>
        {categories.length > 0 && (
          <section aria-labelledby={`${id}-categories`} className='storeSearchSection'>
            <Text id={`${id}-categories`} textStyle='label-sm' className='storeEyebrow'>Categories</Text>
            <div className='storeChips'>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  size='sm'
                  variant='secondary'
                  appearance='ghost'
                  onClick={() => {
                    navigate({ page: 'shop', category: category.id });
                    setText('');
                  }}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </section>
        )}
        {results.length > 0 && (
          <section aria-labelledby={`${id}-products`} className='storeSearchSection'>
            <Text id={`${id}-products`} textStyle='label-sm' className='storeEyebrow'>Products</Text>
            <ul className='storeResults'>
              {results.map((product) => <ResultRow key={product.id} product={product} />)}
            </ul>
          </section>
        )}
        <Button size='sm' variant='primary' appearance='transparent' className='storeSeeAll' onClick={() => search(text)}>
          {`See all results for “${text.trim()}”`}
          <Icon size='xs' className='storeDirectional'><ArrowRightIcon /></Icon>
        </Button>
      </>
    );
  }

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-label='Search' className='storeSearchPanel' dialogClassName='storeSearchDialog'>
        <form role='search' className='storeSearchForm' onSubmit={submit}>
          <TextField size='sm' className='storeGrow'>
            <Icon size='xs' aria-hidden className='storeSearchIcon'><SearchIcon /></Icon>
            <TextFieldInput
              type='search'
              aria-label='Search products'
              placeholder='Search headphones, keyboards, lenses…'
              autoFocus
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </TextField>
          <CloseButton type='button' aria-label='Close search' onClick={() => onChangeOpen(false)} />
        </form>
        <div className='storeSearchBody' aria-live='polite'>
          {body}
        </div>
    </ResponsiveDialog>
  );
}
