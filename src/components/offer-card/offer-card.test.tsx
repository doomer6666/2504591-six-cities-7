import { screen } from '@testing-library/react';
import { OfferCard } from './offer-card';
import { makeOffer } from '@/mocks/offers';
import { renderWithProviders } from '@/test-utils/render-with-providers';

describe('OfferCard', () => {
  it('should render offer title, price, type and image', () => {
    const offer = makeOffer({
      title: 'Nice apartment',
      price: 120,
      type: 'apartment',
      previewImage: 'img/apartment-01.jpg',
    });

    renderWithProviders(<OfferCard offer={offer} />);

    expect(screen.getByText('Nice apartment')).toBeInTheDocument();
    expect(screen.getByText('€120')).toBeInTheDocument();
    expect(screen.getByText('Apartment')).toBeInTheDocument();
    expect(screen.getByAltText('Nice apartment')).toHaveAttribute(
      'src',
      'img/apartment-01.jpg',
    );
  });

  it('should render Premium mark for premium offers', () => {
    renderWithProviders(<OfferCard offer={makeOffer({ isPremium: true })} />);

    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('should not render Premium mark for regular offers', () => {
    renderWithProviders(<OfferCard offer={makeOffer({ isPremium: false })} />);

    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('should show "To bookmarks" text for non-favorite offer', () => {
    const { container } = renderWithProviders(
      <OfferCard offer={makeOffer({ isFavorite: false })} />,
    );

    expect(screen.getByText('To bookmarks')).toBeInTheDocument();
    expect(
      container.querySelector('.place-card__bookmark-button--active'),
    ).toBeNull();
  });

  it('should show "In bookmarks" text and active button for favorite offer', () => {
    const { container } = renderWithProviders(
      <OfferCard offer={makeOffer({ isFavorite: true })} />,
    );

    expect(screen.getByText('In bookmarks')).toBeInTheDocument();
    expect(
      container.querySelector('.place-card__bookmark-button--active'),
    ).toBeInTheDocument();
  });

  it('should link title and image to offer page', () => {
    const offer = makeOffer({ id: '42', title: 'Nice apartment' });

    renderWithProviders(<OfferCard offer={offer} />);

    const links = screen.getAllByRole('link', { name: 'Nice apartment' });

    expect(links).toHaveLength(2);
    links.forEach((link) => {
      expect(link).toHaveAttribute('href', '/offer/42');
    });
  });

  it('should render rating stars width proportional to rating', () => {
    const { container } = renderWithProviders(
      <OfferCard offer={makeOffer({ rating: 4 })} />,
    );

    const stars = container.querySelector('.place-card__stars span');

    expect(stars).toHaveStyle({ width: '80%' });
  });

  it('should render favorite variant classes', () => {
    const { container } = renderWithProviders(
      <OfferCard offer={makeOffer()} variant="favorite" />,
    );

    expect(container.querySelector('.favorites__card')).toBeInTheDocument();
  });

  it('should render near variant classes', () => {
    const { container } = renderWithProviders(
      <OfferCard offer={makeOffer()} variant="near" />,
    );

    expect(container.querySelector('.near-places__card')).toBeInTheDocument();
  });
});
