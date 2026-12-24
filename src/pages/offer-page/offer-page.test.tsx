import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MockAdapter from 'axios-mock-adapter';
import { OfferPage } from './offer-page';
import { api } from '@/app/store';
import type { AuthorizationState } from '@/app/store/reducers/authorization-reducer';
import { createMockStore } from '@/mocks/store';
import {
  makeOffer,
  makeReview,
  mockAuthInfo,
  mockOfferDetails,
  mockReviews,
} from '@/mocks/offers';

vi.mock('@/components/map', () => ({
  default: () => <div data-testid="map-stub" />,
}));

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

const renderOfferPage = (
  authorization: AuthorizationState = authorizedAuthorization,
) => {
  const store = createMockStore({ authorization }, api);

  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/offer/1']}>
        <Routes>
          <Route path="/offer/:id" element={<OfferPage />} />
          <Route path="/login" element={<div>Login page stub</div>} />
          <Route path="/404" element={<div>Not found stub</div>} />
          <Route path="/" element={<div>Main page stub</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

  return { ...view, store };
};

const fillCommentForm = async (
  user: ReturnType<typeof userEvent.setup>,
  reviewText: string,
) => {
  await user.click(screen.getByTitle('perfect'));
  await user.click(screen.getByRole('textbox'));
  await user.paste(reviewText);
};

describe('OfferPage', () => {
  const apiMock = new MockAdapter(api);

  beforeEach(() => {
    apiMock.reset();
    apiMock.onGet('/offers/1').reply(200, mockOfferDetails);
    apiMock.onGet('/comments/1').reply(200, mockReviews);
    apiMock
      .onGet('/offers/1/nearby')
      .reply(200, [makeOffer({ id: '2', title: 'Near offer', price: 500 })]);
  });

  it('should render spinner while offer is loading', () => {
    renderOfferPage();

    expect(screen.getByRole('status')).toHaveTextContent(
      'Загрузка предложения...',
    );
  });

  it('should render offer details after loading', async () => {
    renderOfferPage();

    expect(
      await screen.findByRole('heading', { name: mockOfferDetails.title }),
    ).toBeInTheDocument();
    expect(screen.getByText('€120')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('Wifi')).toBeInTheDocument();
    expect(screen.getByText('Angelina')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
    expect(screen.getByText(mockOfferDetails.description)).toBeInTheDocument();
    expect(screen.getAllByAltText(mockOfferDetails.title)).toHaveLength(
      mockOfferDetails.images.length,
    );
    expect(screen.getByText('First review')).toBeInTheDocument();
    expect(screen.getByText('Second review')).toBeInTheDocument();
    expect(
      screen.getByText('Other places in the neighbourhood'),
    ).toBeInTheDocument();
    expect(screen.getByText('Near offer')).toBeInTheDocument();
    expect(screen.getByTestId('map-stub')).toBeInTheDocument();
  });

  it('should redirect to 404 page when offer is not found', async () => {
    apiMock.reset();
    apiMock.onGet('/offers/1').reply(404);

    renderOfferPage();

    expect(await screen.findByText('Not found stub')).toBeInTheDocument();
  });

  it('should render error message when loading failed', async () => {
    apiMock.reset();
    apiMock.onGet('/offers/1').reply(500);

    renderOfferPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не удалось загрузить данные предложения. Попробуйте позже.',
    );
    expect(
      screen.getByRole('link', { name: 'Вернуться к списку предложений' }),
    ).toHaveAttribute('href', '/');
  });

  it('should hide comment form for unauthorized user', async () => {
    renderOfferPage(unauthorizedAuthorization);

    expect(
      await screen.findByRole('heading', { name: mockOfferDetails.title }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Your review')).not.toBeInTheDocument();
  });

  it('should redirect unauthorized user to login on bookmark click', async () => {
    const user = userEvent.setup();
    renderOfferPage(unauthorizedAuthorization);

    await screen.findByRole('heading', { name: mockOfferDetails.title });
    await user.click(
      screen.getAllByRole('button', { name: 'To bookmarks' })[0],
    );

    expect(await screen.findByText('Login page stub')).toBeInTheDocument();
  });

  it('should send favorite status request for authorized user on bookmark click', async () => {
    const user = userEvent.setup();
    apiMock
      .onPost('/favorite/1/1')
      .reply(200, makeOffer({ id: '1', isFavorite: true }));

    renderOfferPage();

    await screen.findByRole('heading', { name: mockOfferDetails.title });
    await user.click(
      screen.getAllByRole('button', { name: 'To bookmarks' })[0],
    );

    expect(
      await screen.findByRole('button', { name: 'In bookmarks' }),
    ).toBeInTheDocument();
    expect(apiMock.history.post).toHaveLength(1);
    expect(apiMock.history.post[0].url).toBe('/favorite/1/1');
  });

  it('should render comment form for authorized user and publish new review', async () => {
    const user = userEvent.setup();
    const reviewText =
      'Это прекрасное место с видом на город, обязательно приеду ещё раз.';
    apiMock
      .onPost('/comments/1')
      .reply(200, makeReview({ id: '99', comment: reviewText }));

    renderOfferPage();

    expect(await screen.findByText('Your review')).toBeInTheDocument();

    await fillCommentForm(user, reviewText);
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByText(reviewText)).toBeInTheDocument();
    expect(screen.getByText('First review')).toBeInTheDocument();
    await waitFor(() => {
      expect(apiMock.history.post).toHaveLength(1);
    });
    expect(apiMock.history.post[0].url).toBe('/comments/1');
    expect(JSON.parse(apiMock.history.post[0].data as string)).toEqual({
      comment: reviewText,
      // react-hook-form возвращает значение radio-инпута строкой
      rating: '5',
    });
  });
});
