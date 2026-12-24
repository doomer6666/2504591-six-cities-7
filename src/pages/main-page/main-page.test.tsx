import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MainPage from './main-page';
import { createMockStore } from '@/mocks/store';
import { makeOffer, mockAuthInfo, mockCities } from '@/mocks/offers';
import { renderWithProviders } from '@/test-utils/render-with-providers';
import type { RootState } from '@/app/store';

vi.mock('@/components/map', () => ({
  default: () => <div data-testid="map-stub" />,
}));

const SIX_CITY_NAMES = [
  'Paris',
  'Cologne',
  'Brussels',
  'Amsterdam',
  'Hamburg',
  'Dusseldorf',
];

const authorizedAuthorization = {
  status: 'authorized' as const,
  info: mockAuthInfo,
  error: null,
};

const unauthorizedAuthorization = {
  status: 'unauthorized' as const,
  info: null,
  error: null,
};

const mainOffers = [
  makeOffer({ id: '1', title: 'Cheap offer', price: 100, rating: 4.5 }),
  makeOffer({
    id: '2',
    title: 'Expensive offer',
    price: 300,
    rating: 5,
    isPremium: true,
  }),
  makeOffer({ id: '3', title: 'Middle offer', price: 200, rating: 3 }),
  makeOffer({
    id: '4',
    title: 'Amsterdam offer',
    price: 150,
    rating: 4,
    city: mockCities[1],
  }),
];

const loadedOffers = {
  items: mainOffers,
  favoriteItems: [
    makeOffer({ id: '2', title: 'Expensive offer', isFavorite: true }),
  ],
  status: 'succeeded' as const,
  error: null,
};

const renderMainPage = (preloadedState: Partial<RootState> = {}) => {
  const store = createMockStore({
    authorization: unauthorizedAuthorization,
    offers: loadedOffers,
    ...preloadedState,
  });

  return renderWithProviders(<MainPage />, { store });
};

const getRenderedTitles = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('.place-card__name')).map(
    (element) => element.textContent,
  );

describe('MainPage', () => {
  it('should render "Sign in" link for unauthorized user', () => {
    renderMainPage();

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(
      screen.queryByRole('button', { name: 'Sign out' }),
    ).not.toBeInTheDocument();
  });

  it('should render user email, favorites count and "Sign out" for authorized user', () => {
    const { container } = renderMainPage({
      authorization: authorizedAuthorization,
    });

    expect(screen.getByText(mockAuthInfo.email)).toBeInTheDocument();
    expect(
      container.querySelector('.header__favorite-count'),
    ).toHaveTextContent('1');
    expect(
      screen.getByRole('button', { name: 'Sign out' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Sign in' }),
    ).not.toBeInTheDocument();
  });

  it('should render offers count, cards, city tabs and map', () => {
    const { container } = renderMainPage();

    expect(screen.getByText('3 places to stay in Paris')).toBeInTheDocument();
    expect(container.querySelectorAll('article')).toHaveLength(3);
    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
    expect(screen.getByTestId('map-stub')).toBeInTheDocument();
  });

  it('should render all six cities from technical specification', () => {
    renderMainPage();

    SIX_CITY_NAMES.forEach((cityName) => {
      expect(screen.getByText(cityName)).toBeInTheDocument();
    });
  });

  it('should render empty state when there are no offers at all', () => {
    renderMainPage({
      offers: {
        items: [],
        favoriteItems: [],
        status: 'succeeded',
        error: null,
      },
    });

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.queryByText(/places to stay in/)).not.toBeInTheDocument();
  });

  it('should switch city on tab click', async () => {
    const user = userEvent.setup();
    const { store } = renderMainPage();

    await user.click(screen.getByText('Amsterdam'));

    expect(store.getState().city.name).toBe('Amsterdam');
    expect(
      screen.getByText('1 places to stay in Amsterdam'),
    ).toBeInTheDocument();
    expect(screen.getByText('Amsterdam offer')).toBeInTheDocument();
    expect(screen.queryByText('Cheap offer')).not.toBeInTheDocument();
  });

  it('should sort offers by price low to high', async () => {
    const user = userEvent.setup();
    const { container } = renderMainPage();

    await user.click(
      screen.getByRole('option', { name: 'Price: low to high' }),
    );

    expect(getRenderedTitles(container)).toEqual([
      'Cheap offer',
      'Middle offer',
      'Expensive offer',
    ]);
    expect(
      screen.getByRole('button', { name: 'Price: low to high' }),
    ).toBeInTheDocument();
  });

  it('should sort offers by price high to low', async () => {
    const user = userEvent.setup();
    const { container } = renderMainPage();

    await user.click(
      screen.getByRole('option', { name: 'Price: high to low' }),
    );

    expect(getRenderedTitles(container)).toEqual([
      'Expensive offer',
      'Middle offer',
      'Cheap offer',
    ]);
  });

  it('should sort offers by top rating first', async () => {
    const user = userEvent.setup();
    const { container } = renderMainPage();

    await user.click(screen.getByRole('option', { name: 'Top rated first' }));

    expect(getRenderedTitles(container)).toEqual([
      'Expensive offer',
      'Cheap offer',
      'Middle offer',
    ]);
  });

  it('should restore default order when "Popular" is selected again', async () => {
    const user = userEvent.setup();
    const { container } = renderMainPage();

    await user.click(
      screen.getByRole('option', { name: 'Price: low to high' }),
    );
    await user.click(screen.getByRole('option', { name: 'Popular' }));

    expect(getRenderedTitles(container)).toEqual([
      'Cheap offer',
      'Expensive offer',
      'Middle offer',
    ]);
  });

  it('should logout on "Sign out" click', async () => {
    const user = userEvent.setup();
    const { store } = renderMainPage({
      authorization: authorizedAuthorization,
    });

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => {
      expect(store.getState().authorization.status).toBe('unauthorized');
    });
    expect(
      await screen.findByRole('link', { name: 'Sign in' }),
    ).toBeInTheDocument();
  });

  it('should navigate to favorites page via header link', () => {
    renderMainPage({ authorization: authorizedAuthorization });

    const favoritesLink = screen.getByRole('link', {
      name: new RegExp(mockAuthInfo.email),
    });

    expect(favoritesLink).toHaveAttribute('href', '/favorites');
    expect(within(favoritesLink).getByText('1')).toBeInTheDocument();
  });
});
