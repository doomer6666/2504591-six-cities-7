import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {
  changeFavoriteStatus,
  fetchFavoriteOffers,
  fetchOffers,
} from './action';
import { createMockStoreWithApi } from '@/mocks/store';
import { makeOffer, mockOffers } from '@/mocks/offers';

/**
 * Тестируются только асинхронные операции без взаимодействия
 * с внешними зависимостями (localStorage).
 * checkAuth, login и logout не тестируются здесь, так как они
 * вызывают setAuthToken, который обращается к localStorage.
 */
describe('async actions', () => {
  const api = axios.create();
  const mockAdapter = new MockAdapter(api);

  afterEach(() => {
    mockAdapter.reset();
  });

  describe('fetchOffers', () => {
    it('should dispatch fulfilled action and store offers on success', async () => {
      mockAdapter.onGet('/offers').reply(200, mockOffers);
      const store = createMockStoreWithApi(api);

      const result = await store.dispatch(fetchOffers());

      expect(result.type).toBe(fetchOffers.fulfilled.type);
      expect(result.payload).toEqual(mockOffers);
      expect(store.getState().offers.items).toEqual(mockOffers);
      expect(store.getState().offers.status).toBe('succeeded');
      expect(mockAdapter.history.get[0].url).toBe('/offers');
    });

    it('should dispatch rejected action and set failed status on error', async () => {
      mockAdapter.onGet('/offers').reply(500);
      const store = createMockStoreWithApi(api);

      const result = await store.dispatch(fetchOffers());

      expect(result.type).toBe(fetchOffers.rejected.type);
      expect(store.getState().offers.status).toBe('failed');
      expect(store.getState().offers.error).not.toBeNull();
      expect(store.getState().offers.items).toEqual([]);
    });
  });

  describe('fetchFavoriteOffers', () => {
    it('should dispatch fulfilled action and store favorite offers on success', async () => {
      const favoriteOffers = [mockOffers[0]];
      mockAdapter.onGet('/favorite').reply(200, favoriteOffers);
      const store = createMockStoreWithApi(api);

      const result = await store.dispatch(fetchFavoriteOffers());

      expect(result.type).toBe(fetchFavoriteOffers.fulfilled.type);
      expect(result.payload).toEqual(favoriteOffers);
      expect(store.getState().offers.favoriteItems).toEqual(favoriteOffers);
      expect(mockAdapter.history.get[0].url).toBe('/favorite');
    });

    it('should dispatch rejected action and keep state unchanged on error', async () => {
      mockAdapter.onGet('/favorite').reply(401);
      const store = createMockStoreWithApi(api);

      const result = await store.dispatch(fetchFavoriteOffers());

      expect(result.type).toBe(fetchFavoriteOffers.rejected.type);
      expect(store.getState().offers.favoriteItems).toEqual([]);
    });
  });

  describe('changeFavoriteStatus', () => {
    it('should add offer to favorites on success with status 1', async () => {
      const changedOffer = makeOffer({ id: '1', isFavorite: true });
      mockAdapter.onPost('/favorite/1/1').reply(200, changedOffer);
      const store = createMockStoreWithApi(api, {
        offers: {
          items: mockOffers,
          favoriteItems: [],
          status: 'succeeded',
          error: null,
        },
      });

      const result = await store.dispatch(
        changeFavoriteStatus({ offerId: '1', status: 1 }),
      );

      expect(result.type).toBe(changeFavoriteStatus.fulfilled.type);
      expect(result.payload).toEqual(changedOffer);
      expect(store.getState().offers.items[0]).toEqual(changedOffer);
      expect(store.getState().offers.favoriteItems).toEqual([changedOffer]);
      expect(mockAdapter.history.post[0].url).toBe('/favorite/1/1');
    });

    it('should remove offer from favorites on success with status 0', async () => {
      const changedOffer = makeOffer({ id: '1', isFavorite: false });
      mockAdapter.onPost('/favorite/1/0').reply(200, changedOffer);
      const store = createMockStoreWithApi(api, {
        offers: {
          items: mockOffers,
          favoriteItems: [mockOffers[0]],
          status: 'succeeded',
          error: null,
        },
      });

      const result = await store.dispatch(
        changeFavoriteStatus({ offerId: '1', status: 0 }),
      );

      expect(result.type).toBe(changeFavoriteStatus.fulfilled.type);
      expect(store.getState().offers.favoriteItems).toEqual([]);
      expect(mockAdapter.history.post[0].url).toBe('/favorite/1/0');
    });

    it('should encode offer id in request url', async () => {
      const changedOffer = makeOffer({ id: 'a/b', isFavorite: true });
      mockAdapter.onPost('/favorite/a%2Fb/1').reply(200, changedOffer);
      const store = createMockStoreWithApi(api);

      const result = await store.dispatch(
        changeFavoriteStatus({ offerId: 'a/b', status: 1 }),
      );

      expect(result.type).toBe(changeFavoriteStatus.fulfilled.type);
      expect(mockAdapter.history.post[0].url).toBe('/favorite/a%2Fb/1');
    });

    it('should dispatch rejected action on error', async () => {
      mockAdapter.onPost('/favorite/1/1').reply(500);
      const store = createMockStoreWithApi(api, {
        offers: {
          items: mockOffers,
          favoriteItems: [],
          status: 'succeeded',
          error: null,
        },
      });

      const result = await store.dispatch(
        changeFavoriteStatus({ offerId: '1', status: 1 }),
      );

      expect(result.type).toBe(changeFavoriteStatus.rejected.type);
      expect(store.getState().offers.favoriteItems).toEqual([]);
    });
  });
});
