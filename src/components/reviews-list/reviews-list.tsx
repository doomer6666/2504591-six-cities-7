import { memo, useMemo } from 'react';
import { Review } from '@/components/review';
import type { Review as ReviewType } from '@/types';

const MAX_REVIEWS = 10;

type ReviewsListProps = {
  reviews: ReviewType[];
};

const ReviewsListComponent = ({ reviews }: ReviewsListProps) => {
  const visibleReviews = useMemo(
    () =>
      [...reviews]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, MAX_REVIEWS),
    [reviews],
  );

  return (
    <>
      <h2 className="reviews__title">
        Reviews &middot;{' '}
        <span className="reviews__amount">{reviews.length}</span>
      </h2>
      <ul className="reviews__list">
        {visibleReviews.map((review) => (
          <Review key={review.id} review={review} />
        ))}
      </ul>
    </>
  );
};

export const ReviewsList = memo(ReviewsListComponent);
