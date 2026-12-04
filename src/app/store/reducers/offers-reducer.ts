import { createReducer } from '@reduxjs/toolkit';
import type { Offer } from '@/types/offer.type';
import {
  changeFavoriteStatus,
  fetchFavoriteOffers,
  fetchOffers,
  logout,
} from '../action';

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type OffersState = {
  items: Offer[];
  favoriteItems: Offer[];
  status: RequestStatus;
  error: string | null;
};

const initialState: OffersState = {
  items: [],
  favoriteItems: [],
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
  builder.addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
    state.favoriteItems = action.payload;
  });
  builder.addCase(changeFavoriteStatus.fulfilled, (state, action) => {
    const changedOffer = action.payload;
    state.items = state.items.map((offer) =>
      offer.id === changedOffer.id ? changedOffer : offer,
    );
    if (changedOffer.isFavorite) {
      const index = state.favoriteItems.findIndex(
        (offer) => offer.id === changedOffer.id,
      );
      if (index === -1) {
        state.favoriteItems.push(changedOffer);
      } else {
        state.favoriteItems[index] = changedOffer;
      }
    } else {
      state.favoriteItems = state.favoriteItems.filter(
        (offer) => offer.id !== changedOffer.id,
      );
    }
  });
  builder.addCase(logout.fulfilled, (state) => {
    state.favoriteItems = [];
    state.items = state.items.map((offer) =>
      offer.isFavorite ? { ...offer, isFavorite: false } : offer,
    );
  });
});
