import { Icon } from '@vega-ui/react';
import { StarIcon } from '@vega-ui/icons';

interface StarsProps {
  rating: number
}

export function Stars({ rating }: StarsProps) {
  const rounded = Math.round(rating);

  return (
    <span className='storeStars' role='img' aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon key={star} size='xs' className='storeStar' data-off={star > rounded ? '' : undefined} aria-hidden>
          <StarIcon fill='currentColor' />
        </Icon>
      ))}
    </span>
  );
}
