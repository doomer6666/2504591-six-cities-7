import { act, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import MockAdapter from 'axios-mock-adapter';
import { AppRouterProvider } from './RouterProvider';
import { createMockStore, createTestApi } from '@/mocks/store';
import {
  mockAuthInfo,
  mockOfferDetails,
  mockOffers,
  mockReviews,
} from '@/mocks/offers';
import { api } from '@/app/store';
import type { RootState } from '@/app/store';

vi.mock('@/components/map', () => ({
  default: () => <div data-testid="map-stub" />,
}));

const authorizedState = {
  status: 'authorized' as const,
  info: mockAuthInfo,
  error: null,
};

const unauthorizedState = {
  status: 'unauthorized' as const,
  info: null,
  error: null,
};

const loadedOffers = {
  items: mockOffers,
  favoriteItems: [],
  status: 'succeeded' as const,
  error: null,
};

/**
 * Роутер в AppRouterProvider создаётся один раз при загрузке модуля,
 * поэтому для перехода между тестами меняем адрес через pushState
 * и уведомляем роутер событием popstate.
 */
const renderAppAt = (path: string, preloadedState: Partial<RootState>) => {
  const testApi = createTestApi();
  const apiMock = new MockAdapter(testApi);
  apiMock.onGet('/favorite').reply(200, []);
  const store = createMockStore(preloadedState, testApi);

  window.history.pushState({}, '', path);
  const view = render(
    <Provider store={store}>
      <AppRouterProvider />
    </Provider>,
  );
  act(() => {
    window.dispatchEvent(new PopStateEvent('popstate'));
  });

  return { ...view, store };
};

describe('AppRouterProvider routing', () => {
  const backendMock = new MockAdapter(api);

  beforeEach(() => {
    backendMock.reset();
    backendMock.onGet('/offers/1').reply(200, mockOfferDetails);
    backendMock.onGet('/comments/1').reply(200, mockReviews);
    backendMock.onGet('/offers/1/nearby').reply(200, []);
  });

  it('should render main page on "/"', async () => {
    renderAppAt('/', {
      authorization: unauthorizedState,
      offers: loadedOffers,
    });

    expect(
      await screen.findByText('2 places to stay in Paris'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/login',
    );
  });

  it('should render login page on "/login" for unauthorized user', async () => {
    renderAppAt('/login', {
      authorization: unauthorizedState,
      offers: loadedOffers,
    });

    expect(
      await screen.findByRole('heading', { name: 'Sign in' }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
  });

  it('should redirect authorized user from "/login" to main page', async () => {
    renderAppAt('/login', {
      authorization: authorizedState,
      offers: loadedOffers,
    });

    expect(
      await screen.findByText('2 places to stay in Paris'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Sign in' }),
    ).not.toBeInTheDocument();
  });

  it('should render favorites page for authorized user on "/favorites"', async () => {
    renderAppAt('/favorites', {
      authorization: authorizedState,
      offers: loadedOffers,
    });

    expect(
      await screen.findByRole('heading', { name: 'Saved listing' }),
    ).toBeInTheDocument();
  });

  it('should redirect unauthorized user from "/favorites" to login page', async () => {
    renderAppAt('/favorites', {
      authorization: unauthorizedState,
      offers: loadedOffers,
    });

    expect(
      await screen.findByRole('heading', { name: 'Sign in' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Saved listing')).not.toBeInTheDocument();
  });

  it('should render offer page on "/offer/:id"', async () => {
    renderAppAt('/offer/1', {
      authorization: unauthorizedState,
      offers: loadedOffers,
    });

    expect(
      await screen.findByRole('heading', { name: mockOfferDetails.title }),
    ).toBeInTheDocument();
  });

  it('should render 404 page on "/404"', async () => {
    renderAppAt('/404', {
      authorization: unauthorizedState,
      offers: loadedOffers,
    });

    expect(await screen.findByText('404. Page not found')).toBeInTheDocument();
  });

  it('should render 404 page on unknown route', async () => {
    renderAppAt('/some/unknown/route', {
      authorization: unauthorizedState,
      offers: loadedOffers,
    });

    expect(await screen.findByText('404. Page not found')).toBeInTheDocument();
  });
});
