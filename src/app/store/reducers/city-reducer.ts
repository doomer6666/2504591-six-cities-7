import { createReducer } from '@reduxjs/toolkit';
import { changeCityName } from '../action';

type CityState = {
  name: string;
};

const initialState: CityState = {
  name: 'Paris',
};

export const cityReducer = createReducer(initialState, (builder) => {
  builder.addCase(changeCityName, (state, action) => {
    state.name = action.payload;
  });
});
