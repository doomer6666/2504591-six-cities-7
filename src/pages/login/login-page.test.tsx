import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MockAdapter from 'axios-mock-adapter';
import { LoginPage } from './login-page';
import { createMockStore, createTestApi } from '@/mocks/store';
import { mockAuthInfo } from '@/mocks/offers';

const renderLoginPage = () => {
  const testApi = createTestApi();
  const apiMock = new MockAdapter(testApi);
  apiMock.onGet('/favorite').reply(200, []);
  const store = createMockStore(
    { authorization: { status: 'unauthorized', info: null, error: null } },
    testApi,
  );

  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<div>Main page stub</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

  return { ...view, store, apiMock };
};

describe('LoginPage', () => {
  it('should render sign in form', () => {
    renderLoginPage();

    expect(
      screen.getByRole('heading', { name: 'Sign in' }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toHaveAttribute(
      'type',
      'email',
    );
    expect(screen.getByPlaceholderText('Password')).toHaveAttribute(
      'type',
      'password',
    );
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('should render logo link to main page', () => {
    renderLoginPage();

    expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('should not submit form when password has no digit', async () => {
    const user = userEvent.setup();
    const { apiMock } = renderLoginPage();
    apiMock.onPost('/login').reply(200, mockAuthInfo);

    await user.type(screen.getByPlaceholderText('Email'), 'user@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'supersecret');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(apiMock.history.post).toHaveLength(0);
    expect(
      screen.getByRole('heading', { name: 'Sign in' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Main page stub')).not.toBeInTheDocument();
  });

  it('should not submit form when password has no letter', async () => {
    const user = userEvent.setup();
    const { apiMock } = renderLoginPage();
    apiMock.onPost('/login').reply(200, mockAuthInfo);

    await user.type(screen.getByPlaceholderText('Email'), 'user@example.com');
    await user.type(screen.getByPlaceholderText('Password'), '12345678');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(apiMock.history.post).toHaveLength(0);
    expect(
      screen.getByRole('heading', { name: 'Sign in' }),
    ).toBeInTheDocument();
  });

  it('should dispatch login request and navigate to main page on success', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = renderLoginPage();
    apiMock.onPost('/login').reply(200, mockAuthInfo);

    await user.type(screen.getByPlaceholderText('Email'), 'user@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'super123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Main page stub')).toBeInTheDocument();
    expect(store.getState().authorization.status).toBe('authorized');
    expect(store.getState().authorization.info).toEqual(mockAuthInfo);
    expect(apiMock.history.post).toHaveLength(1);
    expect(JSON.parse(apiMock.history.post[0].data as string)).toEqual({
      email: 'user@example.com',
      password: 'super123',
    });
  });

  it('should show error message when login failed', async () => {
    const user = userEvent.setup();
    const { apiMock } = renderLoginPage();
    apiMock
      .onPost('/login')
      .reply(401, { message: 'Неверный логин или пароль.' });

    await user.type(screen.getByPlaceholderText('Email'), 'user@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'super123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Неверный логин или пароль.',
    );
    expect(screen.queryByText('Main page stub')).not.toBeInTheDocument();
  });

  it('should show default error message when login failed without message', async () => {
    const user = userEvent.setup();
    const { apiMock } = renderLoginPage();
    apiMock.onPost('/login').reply(500);

    await user.type(screen.getByPlaceholderText('Email'), 'user@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'super123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Main page stub')).not.toBeInTheDocument();
  });
});
