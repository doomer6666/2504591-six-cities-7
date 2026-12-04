import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';

export const selectCity = (state: RootState) => state.city.name;
export const selectOffers = (state: RootState) => state.offers.items;
export const selectOffersStatus = (state: RootState) => state.offers.status;
export const selectOffersError = (state: RootState) => state.offers.error;
export const selectAuthorizationStatus = (state: RootState) =>
  state.authorization.status;
export const selectAuthInfo = (state: RootState) => state.authorization.info;
export const selectAuthError = (state: RootState) => state.authorization.error;

export const selectCityOffers = createSelector(
  [selectCity, selectOffers],
  (city, offers) => offers.filter((offer) => offer.city.name === city),
);

export const selectFavoriteOffers = createSelector(
  [(state: RootState) => state.offers.favoriteItems],
  (offers) => offers,
);
