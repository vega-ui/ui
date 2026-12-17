import { useId, useState } from 'react';
import { Avatar, AvatarFallback, AvatarIcon, Button, Heading, Meter, MeterTrack, Skeleton, Text } from '@vega-ui/react';
import { MessageSquareIcon, UserIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import type { Review } from '../data';
import { formatCount, formatFullDate, pluralize } from '../format';
import { useRequest } from '../hooks/useRequest';
import { Stars } from './Rating';
import { EmptyState, LoadError } from './StateViews';

const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/);
  const first = Array.from(words[0] ?? '')[0] ?? '';
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : '';
  return `${first}${last}`.toLocaleUpperCase();
};

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return formatFullDate(date);
};

function ReviewItem({ review }: { review: Review }) {
  return (
    <li className='storeReview'>
      <Avatar size='sm' variant={review.initials ? 'primary' : 'secondary'} role='img' aria-label={review.author} className='storeNoShrink'>
        {review.initials ? <AvatarFallback>{initialsOf(review.author)}</AvatarFallback> : <AvatarIcon><UserIcon /></AvatarIcon>}
      </Avatar>
      <div className='storeReviewBody'>
        <div className='storeReviewMeta'>
          <Text textStyle='label' className='storeTruncate'>{review.author}</Text>
          <Text textStyle='caption' className='storeMuted storeAmount'>{daysAgo(review.daysAgo)}</Text>
        </div>
        <div className='storeReviewMeta'>
          <Stars rating={review.rating} />
          <Text textStyle='caption' className='storeMuted storeTruncate'>{review.variant}</Text>
        </div>
        <Text textStyle='label' className='storeReviewTitle'>{review.title}</Text>
        <Text textStyle='body-sm' className='storeMuted storeReviewText'>{review.body}</Text>
      </div>
    </li>
  );
}

function ReviewsSkeleton() {
  return (
    <div className='storeReviews' aria-hidden>
      <div className='storeReviewSummary'>
        <Text textStyle='heading'><Skeleton>4.6</Skeleton></Text>
        <Text textStyle='body-sm'><Skeleton>Based on 214 reviews</Skeleton></Text>
        {[5, 4, 3, 2, 1].map((star) => <Skeleton key={star} asChild><span className='storeSkeletonBar' /></Skeleton>)}
      </div>
      <ul className='storeReviewList'>
        {[0, 1].map((index) => (
          <li key={index} className='storeReview'>
            <Skeleton asChild><span className='storeSkeletonAvatar' /></Skeleton>
            <div className='storeReviewBody'>
              <Text textStyle='label'><Skeleton>Reviewer name</Skeleton></Text>
              <Text textStyle='body-sm'><Skeleton>A short review text that is loading right now.</Skeleton></Text>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const id = useId();
  const { api } = useStore();
  const request = useRequest(productId, () => api.getReviews(productId));
  const [shown, setShown] = useState(3);
  const summary = request.data;

  if (request.status === 'error' && !summary) {
    return <LoadError title='Reviews didn’t load' description='The rest of the page works. Try again in a moment.' onRetry={request.retry} />;
  }

  if (!summary) return <ReviewsSkeleton />;

  if (summary.total === 0) {
    return (
      <EmptyState icon={<MessageSquareIcon />} title='No reviews yet' description='Bought this? Tell other people what you think.'>
        <Button size='sm' variant='secondary' appearance='ghost'>Write a review</Button>
      </EmptyState>
    );
  }

  const largest = Math.max(...summary.distribution, 1);

  return (
    <div className='storeReviews'>
      <div className='storeReviewSummary'>
        <Heading as='h3' textStyle='heading' className='storeAmount'>{summary.average.toFixed(1)}</Heading>
        <Stars rating={summary.average} />
        <Text textStyle='body-sm' className='storeMuted'>{`Based on ${pluralize(summary.total, 'review', 'reviews')}`}</Text>
        <ul className='storeDistribution' aria-label='Rating distribution'>
          {summary.distribution.map((count, index) => {
            const stars = 5 - index;
            return (
              <li key={stars} className='storeDistributionRow'>
                <Text id={`${id}-${stars}`} textStyle='body-sm' className='storeAmount'>{`${stars} ★`}</Text>
                <Meter
                  size='sm'
                  value={count}
                  max={largest}
                  aria-labelledby={`${id}-${stars}`}
                  aria-valuetext={pluralize(count, 'review', 'reviews')}
                  className='storeGrow'
                >
                  <MeterTrack />
                </Meter>
                <Text textStyle='body-sm' className='storeMuted storeAmount storeDistributionCount'>{formatCount(count)}</Text>
              </li>
            );
          })}
        </ul>
        <Button size='sm' variant='secondary' appearance='ghost'>Write a review</Button>
      </div>
      <div className='storeReviewColumn'>
        <ul className='storeReviewList' aria-label='Reviews'>
          {summary.reviews.slice(0, shown).map((review) => <ReviewItem key={review.id} review={review} />)}
        </ul>
        {shown < summary.reviews.length && (
          <Button size='sm' variant='secondary' appearance='ghost' className='storeShowMore' onClick={() => setShown(shown + 3)}>
            Show more reviews
          </Button>
        )}
      </div>
    </div>
  );
}
