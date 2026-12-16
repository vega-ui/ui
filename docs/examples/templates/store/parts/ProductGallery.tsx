import { useId, useRef, useState } from 'react';
import {
  Button,
  ButtonBase,
  Icon,
  PageControl,
  PageControlItem,
  SnapScroller,
  SnapScrollerContent,
  Text,
  type SnapScrollerApiRef,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon, ZoomInIcon } from '@vega-ui/icons';
import type { Product, ProductFinish } from '../data';
import { photoAlt } from '../photos';
import { CloseButton } from './CloseButton';
import { ProductImage } from './ProductImage';
import { ResponsiveDialog } from './ResponsiveDialog';


interface ZoomProps {
  product: Product
  photos: string[]
  index: number
  open: boolean
  onChangeIndex(index: number): void
  onChangeOpen(open: boolean): void
}

function Zoom({ product, photos, index, open, onChangeIndex, onChangeOpen }: ZoomProps) {
  const titleId = useId();
  const photo = photos[index];
  const many = photos.length > 1;

  const step = (delta: number) => onChangeIndex((index + delta + photos.length) % photos.length);

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-labelledby={titleId} className='storeZoom dark' dialogClassName='storeZoomDialog'>
        <div className='storeZoomBar'>
          <Text id={titleId} textStyle='label' className='storeTruncate'>{product.name}</Text>
          {many && <Text textStyle='body-sm' className='storeMuted storeAmount'>{`${index + 1} / ${photos.length}`}</Text>}
          <CloseButton aria-label='Close photo' onClick={() => onChangeOpen(false)} />
        </div>
        <div className='storeZoomStage'>
          <ProductImage key={photo} photo={photo} category={product.category} eager className='storeZoomImage' />
          {many && (
            <>
              <Button square size='sm' variant='secondary' appearance='ghost' className='storeZoomPrev' aria-label='Previous photo' onClick={() => step(-1)}>
                <Icon size='sm' className='storeDirectional'><ChevronLeftIcon /></Icon>
              </Button>
              <Button square size='sm' variant='secondary' appearance='ghost' className='storeZoomNext' aria-label='Next photo' onClick={() => step(1)}>
                <Icon size='sm' className='storeDirectional'><ChevronRightIcon /></Icon>
              </Button>
            </>
          )}
        </div>
        {many && (
          <PageControl size='sm' active={index} aria-label='Photos' className='storeZoomDots' onChangeActive={onChangeIndex}>
            {photos.map((item, itemIndex) => <PageControlItem key={item} index={itemIndex} aria-label={`Photo ${itemIndex + 1}`} />)}
          </PageControl>
        )}
    </ResponsiveDialog>
  );
}

interface ProductGalleryProps {
  product: Product
  color: ProductFinish
}

export function ProductGallery({ product, color }: ProductGalleryProps) {
  const scroller = useRef<SnapScrollerApiRef>(null);
  const [active, setActive] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const photos = color.photos;
  const many = photos.length > 1;

  const show = (index: number) => {
    setActive(index);
    scroller.current?.scrollToElementByKey(index);
  };

  const closeZoom = (open: boolean) => {
    setZoomOpen(open);
    if (!open) scroller.current?.scrollToElementByKey(active);
  };

  if (photos.length === 0) {
    return (
      <section aria-label='Photos' className='storeGallery'>
        <div className='storeGalleryStage'>
          <ProductImage category={product.category} className='storeGalleryImage' />
        </div>
      </section>
    );
  }

  return (
    <section aria-label='Photos' className='storeGallery' data-many={many ? '' : undefined}>
      {many && (
        <div role='group' aria-label='Choose a photo' className='storeThumbs'>
          {photos.map((photo, index) => (
            <ButtonBase
              key={photo}
              type='button'
              variant='secondary'
              appearance='transparent'
              className='storeThumb'
              aria-label={`Photo ${index + 1}: ${photoAlt(photo)}`}
              aria-pressed={active === index}
              onClick={() => show(index)}
            >
              <ProductImage photo={photo} category={product.category} alt='' />
            </ButtonBase>
          ))}
        </div>
      )}
      <div className='storeGalleryStage'>
        <SnapScroller
          apiRef={scroller}
          tabIndex={0}
          aria-label={`${product.name} photos`}
          className='storeGalleryScroller'
          onScrollSnapChange={(_, index) => setActive(index)}
        >
          {photos.map((photo, index) => (
            <SnapScrollerContent key={photo} index={index} className='storeGallerySlide'>
              <ButtonBase
                type='button'
                variant='secondary'
                appearance='transparent'
                className='storeGalleryZoom'
                aria-label={`Enlarge photo ${index + 1}`}
                onClick={() => {
                  setActive(index);
                  setZoomOpen(true);
                }}
              >
                <ProductImage photo={photo} category={product.category} eager={index === 0} className='storeGalleryImage' />
              </ButtonBase>
            </SnapScrollerContent>
          ))}
        </SnapScroller>
        <span className='storeGalleryHint' aria-hidden>
          <Icon size='xs'><ZoomInIcon /></Icon>
        </span>
        {many && (
          <PageControl size='sm' active={active} aria-label='Photos' className='storePageControl' onChangeActive={show}>
            {photos.map((photo, index) => <PageControlItem key={photo} index={index} aria-label={`Photo ${index + 1}`} />)}
          </PageControl>
        )}
      </div>
      <Zoom product={product} photos={photos} index={active} open={zoomOpen} onChangeIndex={setActive} onChangeOpen={closeZoom} />
    </section>
  );
}

export function GalleryPreview({ product }: { product: Product }) {
  const photo = product.colors[0]?.photos[0];

  return (
    <section aria-label='Photos' className='storeGallery'>
      <div className='storeGalleryStage'>
        <ProductImage photo={photo} category={product.category} eager className='storeGalleryImage' />
      </div>
    </section>
  );
}
