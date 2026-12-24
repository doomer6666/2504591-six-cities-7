import { offersReducer } from './offers-reducer';
import {
  changeFavoriteStatus,
  fetchFavoriteOffers,
  fetchOffers,
  logout,
} from '../action';
import { makeOffer, mockOffers } from '@/mocks/offers';
import type { OffersState } from './offers-reducer';

const initialState: OffersState = {
  items: [],
  favoriteItems: [],
  status: 'idle',
  error: null,
};

describe('offersReducer', () => {
  it('should return initial state', () => {
    expect(offersReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should set loading status and clear error on fetchOffers pending', () => {
    const state: OffersState = {
      ...initialState,
      status: 'failed',
      error: 'Some error',
    };

    expect(
      offersReducer(state, fetchOffers.pending('request-id', undefined)),
    ).toEqual({ ...state, status: 'loading', error: null });
  });

  it('should store offers and set succeeded status on fetchOffers fulfilled', () => {
    expect(
      offersReducer(
        { ...initialState, status: 'loading' },
        fetchOffers.fulfilled(mockOffers, 'request-id', undefined),
      ),
    ).toEqual({
      items: mockOffers,
      favoriteItems: [],
      status: 'succeeded',
      error: null,
    });
  });

  it('should set failed status and error on fetchOffers rejected', () => {
    expect(
      offersReducer(
        { ...initialState, status: 'loading' },
        fetchOffers.rejected(
          new Error('Network Error'),
          'request-id',
          undefined,
        ),
      ),
    ).toEqual({
      ...initialState,
      status: 'failed',
      error: 'Network Error',
    });
  });

  it('should set default error message on fetchOffers rejected without message', () => {
    const errorWithoutMessage = {} as Error;

    expect(
      offersReducer(
        { ...initialState, status: 'loading' },
        fetchOffers.rejected(errorWithoutMessage, 'request-id', undefined),
      ),
    ).toEqual({
      ...initialState,
      status: 'failed',
      error: 'Не удалось загрузить предложения.',
    });
  });

  it('should store favorite offers on fetchFavoriteOffers fulfilled', () => {
    const favoriteOffers = [mockOffers[0]];

    expect(
      offersReducer(
        initialState,
        fetchFavoriteOffers.fulfilled(favoriteOffers, 'request-id', undefined),
      ),
    ).toEqual({ ...initialState, favoriteItems: favoriteOffers });
  });

  it('should update offer in items and add it to favorites on changeFavoriteStatus fulfilled', () => {
    const changedOffer = makeOffer({ id: '1', isFavorite: true });
    const state: OffersState = {
      ...initialState,
      items: mockOffers,
      favoriteItems: [],
    };

    expect(
      offersReducer(
        state,
        changeFavoriteStatus.fulfilled(changedOffer, 'request-id', {
          offerId: '1',
          status: 1,
        }),
      ),
    ).toEqual({
      ...state,
      items: [changedOffer, mockOffers[1], mockOffers[2]],
      favoriteItems: [changedOffer],
    });
  });

  it('should update existing favorite offer instead of duplicating it', () => {
    const changedOffer = makeOffer({ id: '1', isFavorite: true, price: 999 });
    const state: OffersState = {
      ...initialState,
      items: mockOffers,
      favoriteItems: [mockOffers[0]],
    };

    expect(
      offersReducer(
        state,
        changeFavoriteStatus.fulfilled(changedOffer, 'request-id', {
          offerId: '1',
          status: 1,
        }),
      ),
    ).toEqual({
      ...state,
      items: [changedOffer, mockOffers[1], mockOffers[2]],
      favoriteItems: [changedOffer],
    });
  });

  it('should remove offer from favorites on changeFavoriteStatus fulfilled with isFavorite false', () => {
    const changedOffer = makeOffer({ id: '1', isFavorite: false });
    const state: OffersState = {
      ...initialState,
      items: mockOffers,
      favoriteItems: [mockOffers[0], mockOffers[2]],
    };

    expect(
      offersReducer(
        state,
        changeFavoriteStatus.fulfilled(changedOffer, 'request-id', {
          offerId: '1',
          status: 0,
        }),
      ),
    ).toEqual({
      ...state,
      items: [changedOffer, mockOffers[1], mockOffers[2]],
      favoriteItems: [mockOffers[2]],
    });
  });

  it('should clear favorites and reset isFavorite flags on logout fulfilled', () => {
    const state: OffersState = {
      items: mockOffers,
      favoriteItems: [mockOffers[2]],
      status: 'succeeded',
      error: null,
    };

    expect(
      offersReducer(
        state,
        logout.fulfilled(undefined, 'request-id', undefined),
      ),
    ).toEqual({
      items: mockOffers.map((offer) => ({ ...offer, isFavorite: false })),
      favoriteItems: [],
      status: 'succeeded',
      error: null,
    });
  });

  it('should not change state on unknown action', () => {
    expect(offersReducer(initialState, { type: 'unknown' })).toEqual(
      initialState,
    );
  });
});
