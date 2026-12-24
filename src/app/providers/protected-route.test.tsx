import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createMockStore } from '@/mocks/store';
import { mockAuthInfo } from '@/mocks/offers';
import type { AuthorizationStatus } from '@/types';
import { ProtectedRoute } from './protected-route';

const LocationDisplay = () => {
  const location = useLocation();
  return <div>Current path: {location.pathname}</div>;
};

const renderProtectedRoute = (status: AuthorizationStatus) => {
  const store = createMockStore({
    authorization: {
      status,
      info: status === 'authorized' ? mockAuthInfo : null,
      error: null,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/favorites']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/favorites" element={<div>Favorites page</div>} />
          </Route>
          <Route
            path="/login"
            element={
              <>
                <div>Login page</div>
                <LocationDisplay />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

describe('ProtectedRoute', () => {
  it('should render protected page for authorized user', () => {
    renderProtectedRoute('authorized');

    expect(screen.getByText('Favorites page')).toBeInTheDocument();
  });

  it('should redirect unauthorized user to login page', () => {
    renderProtectedRoute('unauthorized');

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(screen.queryByText('Favorites page')).not.toBeInTheDocument();
  });

  it('should redirect to "/login" exactly', () => {
    renderProtectedRoute('unauthorized');

    expect(screen.getByText('Current path: /login')).toBeInTheDocument();
  });

  it('should show spinner while authorization status is unknown', () => {
    renderProtectedRoute('unknown');

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Favorites page')).not.toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });
});
