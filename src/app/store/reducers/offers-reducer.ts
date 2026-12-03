import { createReducer } from '@reduxjs/toolkit';
import type { Offer } from '@/types/offer.type';
import { fetchOffers } from '../action';

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type OffersState = {
  items: Offer[];
  status: RequestStatus;
  error: string | null;
};

const initialState: OffersState = {
  items: [],
  status: 'idle',
  error: null,
};

export const offersReducer = createReducer(initialState, (builder) => {
  builder.addCase(fetchOffers.pending, (state) => {
    state.status = 'loading';
    state.error = null;
  });
  builder.addCase(fetchOffers.fulfilled, (state, action) => {
    state.items = action.payload;
    state.status = 'succeeded';
  });
  builder.addCase(fetchOffers.rejected, (state, action) => {
    state.status = 'failed';
    state.error =
      action.error.message ?? 'Не удалось загрузить предложения.';
  });
});
