import { render, screen } from '@testing-library/react';
import { ReviewsList } from './reviews-list';
import { mockReviews } from '@/mocks/offers';

describe('ReviewsList', () => {
  it('should render reviews count in title', () => {
    const { container } = render(<ReviewsList reviews={mockReviews} />);

    expect(screen.getByText('Reviews ·')).toBeInTheDocument();
    expect(container.querySelector('.reviews__amount')).toHaveTextContent(
      String(mockReviews.length),
    );
  });

  it('should render all reviews', () => {
    const { container } = render(<ReviewsList reviews={mockReviews} />);

    mockReviews.forEach((review) => {
      expect(screen.getByText(review.comment)).toBeInTheDocument();
    });
    expect(container.querySelectorAll('.reviews__item')).toHaveLength(
      mockReviews.length,
    );
  });

  it('should render zero count and empty list when no reviews', () => {
    const { container } = render(<ReviewsList reviews={[]} />);

    expect(container.querySelector('.reviews__amount')).toHaveTextContent('0');
    expect(container.querySelectorAll('.reviews__item')).toHaveLength(0);
  });
});
