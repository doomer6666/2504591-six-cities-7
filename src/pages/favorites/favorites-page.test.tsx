import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MockAdapter from 'axios-mock-adapter';
import { FavoritesPage } from './favorites-page';
import { createMockStore, createTestApi } from '@/mocks/store';
import { mockAuthInfo, mockOffers } from '@/mocks/offers';
import { renderWithProviders } from '@/test-utils/render-with-providers';

const authorizedAuthorization = {
  status: 'authorized' as const,
  info: mockAuthInfo,
  error: null,
};

const renderFavoritesPage = (favoriteOffers = mockOffers) => {
  const testApi = createTestApi();
  const apiMock = new MockAdapter(testApi);
  apiMock.onGet('/favorite').reply(200, favoriteOffers);
  const store = createMockStore(
    { authorization: authorizedAuthorization },
    testApi,
  );

  const view = renderWithProviders(<FavoritesPage />, { store });

  return { ...view, store, apiMock };
};

describe('FavoritesPage', () => {
  it('should render "Saved listing" heading', async () => {
    renderFavoritesPage();

    expect(
      screen.getByRole('heading', { name: 'Saved listing' }),
    ).toBeInTheDocument();
    await screen.findByText('First offer');
  });

  it('should request favorite offers from API on mount', async () => {
    const { apiMock } = renderFavoritesPage();

    await screen.findByText('First offer');

    expect(apiMock.history.get).toHaveLength(1);
    expect(apiMock.history.get[0].url).toBe('/favorite');
  });

  it('should render favorite offers grouped by cities', async () => {
    renderFavoritesPage();

    expect(await screen.findByText('First offer')).toBeInTheDocument();
    expect(screen.getByText('Second offer')).toBeInTheDocument();
    expect(screen.getByText('Third offer')).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
  });

  it('should render user email and favorites count in header', async () => {
    const { container } = renderFavoritesPage();

    await screen.findByText('First offer');

    expect(screen.getByText(mockAuthInfo.email)).toBeInTheDocument();
    expect(
      container.querySelector('.header__favorite-count'),
    ).toHaveTextContent(String(mockOffers.length));
  });

  it('should render empty state when there are no favorites', async () => {
    renderFavoritesPage([]);

    expect(await screen.findByText('Nothing yet')).toBeInTheDocument();
    expect(
      screen.getByText(/Save properties by clicking the bookmark icon/),
    ).toBeInTheDocument();
  });

  it('should logout on "Sign out" button click', async () => {
    const user = userEvent.setup();
    const { store } = renderFavoritesPage();

    await screen.findByText('First offer');
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => {
      expect(store.getState().authorization.status).toBe('unauthorized');
    });
  });
});
