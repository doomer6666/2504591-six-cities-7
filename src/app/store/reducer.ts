import { combineReducers } from '@reduxjs/toolkit';
import { authorizationReducer } from './reducers/authorization-reducer';
import { cityReducer } from './reducers/city-reducer';
import { offersReducer } from './reducers/offers-reducer';

export const reducer = combineReducers({
  authorization: authorizationReducer,
  city: cityReducer,
  offers: offersReducer,
});
