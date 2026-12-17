import { useId } from 'react';
import { Button, Text, Toast, ToastClose, ToastRegion, useToastContext, type ToastQueue } from '@vega-ui/react';
import { useStore } from '../context';
import type { Product } from '../data';
import { CloseButton } from './CloseButton';
import { ProductImage } from './ProductImage';

export interface CartNotice {
  product: Product
  photo?: string
  detail: string
  undo(): void
  view(): void
}

function CartToast() {
  const { content } = useToastContext<CartNotice>();
  const titleId = useId();

  return (
    <Toast aria-labelledby={titleId} className='storeToast storeOverlay'>
      <ProductImage photo={content.photo} category={content.product.category} alt='' className='storeToastPhoto' />
      <div className='storeToastText'>
        <Text id={titleId} textStyle='label'>Added to bag</Text>
        <Text textStyle='body-sm' className='storeMuted storeTruncate'>{content.detail}</Text>
      </div>
      <ToastClose asChild onClick={content.undo}>
        <Button size='sm' variant='secondary' appearance='transparent' className='storeNoShrink'>Undo</Button>
      </ToastClose>
      <ToastClose asChild onClick={content.view}>
        <Button size='sm' variant='primary' appearance='ghost' className='storeNoShrink'>View bag</Button>
      </ToastClose>
      <ToastClose asChild className='storeToastDismiss'>
        <CloseButton aria-label='Dismiss' />
      </ToastClose>
    </Toast>
  );
}

export function CartToastRegion({ queue }: { queue: ToastQueue<CartNotice> }) {
  const { container } = useStore();

  return (
    <ToastRegion queue={queue} container={container} aria-label='Cart notifications' className='storeToastRegion'>
      <CartToast />
    </ToastRegion>
  );
}
