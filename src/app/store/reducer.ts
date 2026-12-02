import type { Offer } from '@/types/offer.type';
import { createReducer } from '@reduxjs/toolkit';
import type { AuthInfo, AuthorizationStatus } from '@/types';
import {
  changeAuthorizationStatus,
  changeCityName,
  checkAuth,
  fetchOffers,
  login,
  logout,
} from './action';

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

type AppState = {
  cityName: string;
  offers: Offer[];
  offersStatus: RequestStatus;
  offersError: string | null;
  authorizationStatus: AuthorizationStatus;
  authInfo: AuthInfo | null;
  authError: string | null;
};

const initialState: AppState = {
  cityName: 'Paris',
  offers: [],
  offersStatus: 'idle',
  offersError: null,
  authorizationStatus: 'unknown',
  authInfo: null,
  authError: null,
};

export const reducer = createReducer(initialState, (builder) => {
  builder.addCase(changeAuthorizationStatus, (state, action) => {
    state.authorizationStatus = action.payload;
    if (action.payload !== 'authorized') {
      state.authInfo = null;
    }
  });
  builder.addCase(changeCityName, (state, action) => {
    state.cityName = action.payload;
  });
  builder.addCase(checkAuth.pending, (state) => {
    state.authError = null;
  });
  builder.addCase(checkAuth.fulfilled, (state, action) => {
    state.authInfo = action.payload;
    state.authError = null;
  });
  builder.addCase(checkAuth.rejected, (state, action) => {
    state.authInfo = null;
    state.authError = action.payload?.isUnauthorized
      ? null
      : action.payload?.message ?? action.error.message ?? 'Ошибка авторизации.';
  });
  builder.addCase(login.fulfilled, (state, action) => {
    state.authInfo = action.payload;
    state.authError = null;
  });
  builder.addCase(logout.fulfilled, (state) => {
    state.authInfo = null;
    state.authError = null;
  });
  builder.addCase(fetchOffers.pending, (state) => {
    state.offersStatus = 'loading';
    state.offersError = null;
  });
  builder.addCase(fetchOffers.fulfilled, (state, action) => {
    state.offers = action.payload;
    state.offersStatus = 'succeeded';
  });
  builder.addCase(fetchOffers.rejected, (state, action) => {
    state.offersStatus = 'failed';
    state.offersError = action.error.message ?? 'Не удалось загрузить предложения.';
  });
});
