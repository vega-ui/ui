import { useEffect, useId, useRef, useState } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Heading,
  Icon,
  Separator,
  Skeleton,
  Text,
} from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { FINANCING_MONTHS, linePrice, type Product } from '../data';
import { categoryName, formatCount, formatPrice, monthlyPrice } from '../format';
import { useRequest } from '../hooks/useRequest';
import { AppLink } from '../parts/AppLink';
import { GalleryPreview, ProductGallery } from '../parts/ProductGallery';
import { fromPrice, isNew } from '../parts/ProductCard';
import { ProductReviews } from '../parts/ProductReviews';
import { Stars } from '../parts/Rating';
import { AddButtonLabel, BuyBox, useAddedFlash, type Selection } from '../parts/product/BuyBox';
import { CompareDialog } from '../parts/product/CompareDialog';
import { ProductDetails, ProductStory } from '../parts/product/ProductSections';
import { Recommendations } from '../parts/product/Recommendations';
import { LoadError } from '../parts/StateViews';

function Chevron() {
  return (
    <BreadcrumbSeparator>
      <Icon className='storeDirectional' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
    </BreadcrumbSeparator>
  );
}

function ProductBreadcrumb({ product }: { product: Product }) {
  return (
    <Breadcrumb aria-label='Breadcrumb' size='sm' className='storeBreadcrumb'>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <AppLink to={{ page: 'home' }}>Home</AppLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <Chevron />
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <AppLink to={{ page: 'shop', category: product.category }}>{categoryName(product.category)}</AppLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <Chevron />
        <BreadcrumbItem className='storeBreadcrumbCurrent'>
          <BreadcrumbLink asChild current>
            <AppLink to={{ page: 'product', productId: product.id }}>{product.name}</AppLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

interface StickyBarProps {
  product: Product
  selection: Selection
  added: boolean
  onAdd(): void
}

function StickyBar({ product, selection, added, onAdd }: StickyBarProps) {
  const soldOut = product.stock === 0;
  const total = linePrice({ product, option: selection.option, care: selection.care }) * selection.quantity;

  return (
    <div className='storeStickyBar'>
      <span className='storeStickyText'>
        <Text textStyle='label' className='storeTruncate'>{product.name}</Text>
        <Text textStyle='caption' className='storeMuted storeTruncate'>{`${selection.color.name} · ${selection.option.label}`}</Text>
      </span>
      <Button size='sm' className='storeAddButton' data-added={added ? '' : undefined} aria-disabled={soldOut || undefined} onClick={onAdd}>
        {soldOut || added ? <AddButtonLabel soldOut={soldOut} added={added} /> : `Add to Bag · ${formatPrice(total)}`}
      </Button>
    </div>
  );
}

function ProductIntro({ product, onShowReviews }: { product: Product, onShowReviews(): void }) {
  const monthly = monthlyPrice(product.price);

  return (
    <header className='storeProductIntro'>
      {isNew(product) && <Text textStyle='label' className='storeNew'>New</Text>}
      <Heading as='h1' textStyle='display' className='storeProductTitle'>{product.name}</Heading>
      {product.tagline && <Text textStyle='title' className='storeMuted'>{product.tagline}</Text>}
      <Text textStyle='body-sm' className='storeAmount'>
        {monthly ? `${fromPrice(product)} or ${monthly} for ${FINANCING_MONTHS} mo.` : fromPrice(product)}
      </Text>
      {product.rating !== undefined && product.reviewCount > 0 ? (
        <Button size='sm' variant='secondary' appearance='transparent' className='storeRatingLink' onClick={onShowReviews}>
          <Stars rating={product.rating} />
          <span className='storeAmount'>{product.rating.toFixed(1)}</span>
          <span className='storeMuted storeTruncate'>{`${formatCount(product.reviewCount)} reviews`}</span>
        </Button>
      ) : (
        <Text textStyle='body-sm' className='storeMuted'>No reviews yet</Text>
      )}
    </header>
  );
}

function ProductView({ product, buy }: { product: Product, buy: boolean }) {
  const id = useId();
  const { addToCart } = useStore();
  const reviewsRef = useRef<HTMLElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<Selection>(() => ({
    color: product.colors[0],
    option: product.options.find((item) => !item.soldOut) ?? product.options[0],
    care: false,
    quantity: 1,
  }));
  const [added, flash] = useAddedFlash();
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    if (buy) buyRef.current?.scrollIntoView({ block: 'start' });
  }, [buy]);

  const add = () => {
    if (product.stock === 0) return;
    addToCart({ product, ...selection });
    flash();
  };

  return (
    <>
      <div className='storeContainer'>
        <ProductBreadcrumb product={product} />
        <ProductIntro product={product} onShowReviews={() => reviewsRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })} />
        <div className='storeProductGrid'>
          <ProductGallery key={selection.color.value} product={product} color={selection.color} />
          <div ref={buyRef} className='storeBuyAside'>
            <BuyBox
              product={product}
              selection={selection}
              added={added}
              onChange={setSelection}
              onAdd={add}
              onCompare={() => setCompareOpen(true)}
            />
          </div>
        </div>
      </div>
      <ProductStory product={product} color={selection.color} />
      <div className='storeContainer'>
        <ProductDetails product={product} />
        <Separator className='storeRule' />
        <section ref={reviewsRef} aria-labelledby={`${id}-reviews`} className='storeSection storeReviewsSection'>
          <div className='storeSectionHead'>
            <Heading id={`${id}-reviews`} as='h2' textStyle='title-lg'>Reviews</Heading>
          </div>
          <ProductReviews productId={product.id} />
        </section>
        <Recommendations productId={product.id} />
      </div>
      <StickyBar product={product} selection={selection} added={added} onAdd={add} />
      <CompareDialog product={product} open={compareOpen} onChangeOpen={setCompareOpen} />
    </>
  );
}

function ProductSkeleton({ preview }: { preview?: Product }) {
  return (
    <div className='storeContainer' aria-label='Loading product'>
      <div className='storeBreadcrumb' aria-hidden><Text textStyle='body-sm'><Skeleton>Home · Category · Product</Skeleton></Text></div>
      <div className='storeProductIntro' aria-hidden>
        <Heading as='h1' textStyle='display' className='storeProductTitle'>{preview ? preview.name : <Skeleton>Product name</Skeleton>}</Heading>
        <Text textStyle='title'><Skeleton>A one-line product tagline</Skeleton></Text>
      </div>
      <div className='storeProductGrid' aria-hidden>
        {preview ? (
          <GalleryPreview product={preview} />
        ) : (
          <section className='storeGallery'>
            <Skeleton asChild><div className='storeGalleryStage' /></Skeleton>
          </section>
        )}
        <div className='storeBuyAside'>
          <div className='storeBuyBox'>
            <Skeleton asChild><span className='storeSkeletonBlock' /></Skeleton>
            <Skeleton asChild><span className='storeSkeletonBlock storeSkeletonTall' /></Skeleton>
            <Skeleton asChild><span className='storeSkeletonField' /></Skeleton>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ProductPageProps {
  productId: string
  preview?: Product
  buy?: boolean
}

export function ProductPage({ productId, preview, buy = false }: ProductPageProps) {
  const { api } = useStore();
  const request = useRequest(productId, () => api.getProduct(productId));
  const product = request.data;

  if (request.status === 'error') {
    return (
      <div className='storeContainer storePagePad'>
        <LoadError title='This product didn’t load' description='Check your connection and try again.' onRetry={request.retry} />
      </div>
    );
  }

  if (!product) return <ProductSkeleton preview={preview} />;

  return <ProductView product={product} buy={buy} />;
}
