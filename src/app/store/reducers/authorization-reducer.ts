import { createReducer } from '@reduxjs/toolkit';
import type { AuthInfo, AuthorizationStatus } from '@/types';
import {
  changeAuthorizationStatus,
  checkAuth,
  login,
  logout,
} from '../action';

export type AuthorizationState = {
  status: AuthorizationStatus;
  info: AuthInfo | null;
  error: string | null;
};

const initialState: AuthorizationState = {
  status: 'unknown',
  info: null,
  error: null,
};

export const authorizationReducer = createReducer(initialState, (builder) => {
  builder.addCase(changeAuthorizationStatus, (state, action) => {
    state.status = action.payload;
    if (action.payload !== 'authorized') {
      state.info = null;
    }
  });
  builder.addCase(checkAuth.pending, (state) => {
    state.error = null;
  });
  builder.addCase(checkAuth.fulfilled, (state, action) => {
    state.info = action.payload;
    state.error = null;
  });
  builder.addCase(checkAuth.rejected, (state, action) => {
    state.info = null;
    state.error = action.payload?.isUnauthorized
      ? null
      : action.payload?.message ?? action.error.message ?? 'Ошибка авторизации.';
  });
  builder.addCase(login.fulfilled, (state, action) => {
    state.info = action.payload;
    state.error = null;
  });
  builder.addCase(logout.fulfilled, (state) => {
    state.info = null;
    state.error = null;
  });
});
