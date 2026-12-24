import { screen } from '@testing-library/react';
import { App } from './app';
import { renderWithProviders } from '@/test-utils/render-with-providers';
import { createMockStore } from '@/mocks/store';
import { mockAuthInfo, mockOffers } from '@/mocks/offers';
import type { RootState } from '@/app/store';

vi.mock('./providers', () => ({
  AppRouterProvider: () => <div>App router content</div>,
}));

const succeededOffers = {
  items: mockOffers,
  favoriteItems: [],
  status: 'succeeded' as const,
  error: null,
};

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

const renderApp = (preloadedState: Partial<RootState> = {}) =>
  renderWithProviders(<App />, { store: createMockStore(preloadedState) });

describe('App', () => {
  it('should render spinner while offers request is idle', () => {
    renderApp({
      offers: { ...succeededOffers, items: [], status: 'idle' },
      authorization: unauthorizedState,
    });

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('App router content')).not.toBeInTheDocument();
  });

  it('should render spinner while offers are loading', () => {
    renderApp({
      offers: { ...succeededOffers, items: [], status: 'loading' },
      authorization: unauthorizedState,
    });

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('should render spinner while authorization status is unknown', () => {
    renderApp({ offers: succeededOffers });

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('App router content')).not.toBeInTheDocument();
  });

  it('should render offers error message when offers request failed', () => {
    renderApp({
      offers: {
        items: [],
        favoriteItems: [],
        status: 'failed',
        error: 'Не удалось загрузить предложения.',
      },
      authorization: unauthorizedState,
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Не удалось загрузить предложения.',
    );
    expect(screen.queryByText('App router content')).not.toBeInTheDocument();
  });

  it('should render default offers error message when error is empty', () => {
    renderApp({
      offers: { items: [], favoriteItems: [], status: 'failed', error: null },
      authorization: unauthorizedState,
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Сервер предложений временно недоступен.',
    );
  });

  it('should render authorization error message', () => {
    renderApp({
      offers: succeededOffers,
      authorization: {
        status: 'unauthorized',
        info: null,
        error: 'Сервер авторизации недоступен.',
      },
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Сервер авторизации недоступен.',
    );
    expect(screen.queryByText('App router content')).not.toBeInTheDocument();
  });

  it('should render router when offers are loaded and user is authorized', () => {
    renderApp({
      offers: succeededOffers,
      authorization: authorizedState,
    });

    expect(screen.getByText('App router content')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('should render router when offers are loaded and user is unauthorized', () => {
    renderApp({
      offers: succeededOffers,
      authorization: unauthorizedState,
    });

    expect(screen.getByText('App router content')).toBeInTheDocument();
  });
});
