import { useState, type ComponentType } from 'react';
import { CameraIcon, HeadphonesIcon, KeyboardIcon, LaptopIcon, PlugIcon, WatchIcon } from '@vega-ui/icons';
import type { CategoryId } from '../data';
import { photoAlt, photoFrame, photoSrc } from '../photos';

interface GlyphProps {
  strokeWidth?: number
  'aria-hidden'?: boolean
}

const GLYPHS: Record<CategoryId, ComponentType<GlyphProps>> = {
  audio: HeadphonesIcon,
  desk: KeyboardIcon,
  computing: LaptopIcon,
  cameras: CameraIcon,
  wearables: WatchIcon,
  power: PlugIcon,
};

interface ProductImageProps {
  photo?: string
  category: CategoryId
  alt?: string
  eager?: boolean
  className?: string
}

export function ProductImage({ photo, category, alt, eager = false, className }: ProductImageProps) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const classes = className ? `storeImage ${className}` : 'storeImage';
  const src = photo ? photoSrc(photo) : undefined;

  if (!photo || !src || failedPhoto === photo) {
    const Glyph = GLYPHS[category];
    const labelled = alt !== '';

    return (
      <span className={classes} data-empty='' role={labelled ? 'img' : undefined} aria-label={labelled ? 'No photo yet' : undefined}>
        <Glyph strokeWidth={1.25} aria-hidden />
      </span>
    );
  }

  const frame = photoFrame(photo);

  return (
    <span className={classes} data-fit={frame.fit}>
      <img
        className='storeImagePhoto'
        style={{ objectPosition: frame.focal }}
        src={src}
        alt={alt ?? photoAlt(photo)}
        width={800}
        height={1000}
        loading={eager ? 'eager' : 'lazy'}
        decoding='async'
        onError={() => setFailedPhoto(photo)}
      />
    </span>
  );
}
