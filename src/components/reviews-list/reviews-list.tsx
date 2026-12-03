import { memo } from 'react';
import { Review } from '@/components/review';
import type { Review as ReviewType } from '@/types';

type ReviewsListProps = {
  reviews: ReviewType[];
};

const ReviewsListComponent = ({ reviews }: ReviewsListProps) => (
  <>
    <h2 className="reviews__title">
      Reviews &middot; <span className="reviews__amount">{reviews.length}</span>
    </h2>
    <ul className="reviews__list">
      {reviews.map((review) => (
        <Review key={review.id} review={review} />
      ))}
    </ul>
  </>
);

export const ReviewsList = memo(ReviewsListComponent);
