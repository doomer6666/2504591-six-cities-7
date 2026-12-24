import { configureStore } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import { reducer } from '@/app/store/reducer';
import type { RootState } from '@/app/store';

const defaultState: RootState = reducer(undefined, { type: '@@init' });

export const makeMockState = (
  overrides: Partial<RootState> = {},
): RootState => ({
  ...defaultState,
  ...overrides,
  authorization: {
    ...defaultState.authorization,
    ...overrides.authorization,
  },
  city: { ...defaultState.city, ...overrides.city },
  offers: { ...defaultState.offers, ...overrides.offers },
});

export const createMockStore = (preloadedState: Partial<RootState> = {}) =>
  configureStore({
    reducer,
    preloadedState: makeMockState(preloadedState),
  });

export const createMockStoreWithApi = (
  api: AxiosInstance,
  preloadedState: Partial<RootState> = {},
) =>
  configureStore({
    reducer,
    preloadedState: makeMockState(preloadedState),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: { extraArgument: api },
      }),
  });
