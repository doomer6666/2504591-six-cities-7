import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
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

  it('should highlight hovered offer and notify callback', async () => {
    const user = userEvent.setup();
    const onActiveOfferChange = vi.fn();

    renderWithProviders(
      <OfferList
        offers={mockOffers}
        onActiveOfferChange={onActiveOfferChange}
      />,
    );

    const cards = screen.getAllByRole('article');

    await user.hover(cards[0]);

    expect(onActiveOfferChange).toHaveBeenLastCalledWith(mockOffers[0].id);
    expect(cards[0]).toHaveAttribute('aria-current', 'true');
    expect(cards[1]).not.toHaveAttribute('aria-current');

    await user.unhover(cards[0]);

    expect(onActiveOfferChange).toHaveBeenLastCalledWith(null);
    expect(cards[0]).not.toHaveAttribute('aria-current');
  });
});
