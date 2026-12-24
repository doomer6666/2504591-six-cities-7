import { render, screen } from '@testing-library/react';
import { Review } from './review';
import { makeReview } from '@/mocks/offers';

describe('Review', () => {
  it('should render author name, comment and avatar', () => {
    const review = makeReview({
      comment: 'Great stay!',
      user: { name: 'Max', avatarUrl: 'img/avatar.svg', isPro: false },
    });

    render(<Review review={review} />);

    expect(screen.getByText('Max')).toBeInTheDocument();
    expect(screen.getByText('Great stay!')).toBeInTheDocument();
    expect(screen.getByAltText('Max avatar')).toHaveAttribute(
      'src',
      'img/avatar.svg',
    );
  });

  it('should render date in "Month Year" format', () => {
    render(<Review review={makeReview({ date: '2019-04-15' })} />);

    expect(screen.getByText('April 2019')).toBeInTheDocument();
  });

  it('should render rating stars width proportional to rating', () => {
    const { container } = render(<Review review={makeReview({ rating: 5 })} />);

    const stars = container.querySelector('.reviews__stars span');

    expect(stars).toHaveStyle({ width: '100%' });
  });
});
