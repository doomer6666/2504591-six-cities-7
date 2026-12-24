import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MockAdapter from 'axios-mock-adapter';
import { Route, Routes } from 'react-router-dom';
import { OfferCard } from './offer-card';
import { makeOffer, mockAuthInfo } from '@/mocks/offers';
import { createMockStore, createTestApi } from '@/mocks/store';
import { renderWithProviders } from '@/test-utils/render-with-providers';

const authorizedAuthorization = {
  status: 'authorized' as const,
  info: mockAuthInfo,
  error: null,
};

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

  it('should redirect unauthorized user to login page on bookmark click', async () => {
    const user = userEvent.setup();
    const store = createMockStore({
      authorization: { status: 'unauthorized', info: null, error: null },
    });

    renderWithProviders(
      <Routes>
        <Route path="/" element={<OfferCard offer={makeOffer()} />} />
        <Route path="/login" element={<div>Login page stub</div>} />
      </Routes>,
      { store },
    );

    await user.click(screen.getByRole('button', { name: 'To bookmarks' }));

    expect(screen.getByText('Login page stub')).toBeInTheDocument();
  });

  it('should send favorite status request on bookmark click for authorized user', async () => {
    const user = userEvent.setup();
    const testApi = createTestApi();
    const apiMock = new MockAdapter(testApi);
    apiMock
      .onPost('/favorite/1/1')
      .reply(200, makeOffer({ id: '1', isFavorite: true }));
    const store = createMockStore(
      { authorization: authorizedAuthorization },
      testApi,
    );

    renderWithProviders(
      <OfferCard offer={makeOffer({ id: '1', isFavorite: false })} />,
      { store },
    );

    await user.click(screen.getByRole('button', { name: 'To bookmarks' }));

    await waitFor(() => {
      expect(apiMock.history.post).toHaveLength(1);
    });
    expect(apiMock.history.post[0].url).toBe('/favorite/1/1');
    expect(store.getState().offers.favoriteItems).toHaveLength(1);
  });

  it('should notify about active offer on hover', async () => {
    const user = userEvent.setup();
    const onActiveOfferChange = vi.fn();
    const offer = makeOffer({ id: '7' });

    renderWithProviders(
      <OfferCard offer={offer} onActiveOfferChange={onActiveOfferChange} />,
    );

    const card = screen.getByRole('article');

    await user.hover(card);

    expect(onActiveOfferChange).toHaveBeenLastCalledWith('7');

    await user.unhover(card);

    expect(onActiveOfferChange).toHaveBeenLastCalledWith(null);
  });
});
