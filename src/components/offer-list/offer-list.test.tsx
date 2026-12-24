import { screen } from '@testing-library/react';
import { OfferList } from './offer-list';
import { mockOffers } from '@/mocks/offers';
import { renderWithProviders } from '@/test-utils/render-with-providers';

describe('OfferList', () => {
  it('should render all offers', () => {
    const { container } = renderWithProviders(
      <OfferList offers={mockOffers} />,
    );

    mockOffers.forEach((offer) => {
      expect(screen.getByText(offer.title)).toBeInTheDocument();
    });
    expect(container.querySelectorAll('article')).toHaveLength(
      mockOffers.length,
    );
  });

  it('should render nothing when offers list is empty', () => {
    const { container } = renderWithProviders(<OfferList offers={[]} />);

    expect(container.querySelectorAll('article')).toHaveLength(0);
  });

  it('should apply custom class name', () => {
    const { container } = renderWithProviders(
      <OfferList offers={mockOffers} className="custom-list" />,
    );

    expect(container.querySelector('.custom-list')).toBeInTheDocument();
  });
});
