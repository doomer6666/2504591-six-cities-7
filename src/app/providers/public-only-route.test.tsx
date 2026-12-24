import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createMockStore } from '@/mocks/store';
import { mockAuthInfo } from '@/mocks/offers';
import type { AuthorizationStatus } from '@/types';
import { PublicOnlyRoute } from './public-only-route';

const LocationDisplay = () => {
  const location = useLocation();
  return <div>Current path: {location.pathname}</div>;
};

const renderPublicOnlyRoute = (status: AuthorizationStatus) => {
  const store = createMockStore({
    authorization: {
      status,
      info: status === 'authorized' ? mockAuthInfo : null,
      error: null,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <div>Main page</div>
                <LocationDisplay />
              </>
            }
          />
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<div>Login page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

describe('PublicOnlyRoute', () => {
  it('should render login page for unauthorized user', () => {
    renderPublicOnlyRoute('unauthorized');

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('should redirect authorized user to main page', () => {
    renderPublicOnlyRoute('authorized');

    expect(screen.getByText('Main page')).toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });

  it('should redirect to "/" exactly', () => {
    renderPublicOnlyRoute('authorized');

    expect(screen.getByText('Current path: /')).toBeInTheDocument();
  });

  it('should show spinner while authorization status is unknown', () => {
    renderPublicOnlyRoute('unknown');

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
    expect(screen.queryByText('Main page')).not.toBeInTheDocument();
  });
});
