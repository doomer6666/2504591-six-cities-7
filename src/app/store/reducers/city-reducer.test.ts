import { cityReducer } from './city-reducer';
import { changeCityName } from '../action';

describe('cityReducer', () => {
  it('should return initial state', () => {
    expect(cityReducer(undefined, { type: 'unknown' })).toEqual({
      name: 'Paris',
    });
  });

  it('should change city name', () => {
    expect(cityReducer({ name: 'Paris' }, changeCityName('Amsterdam'))).toEqual(
      {
        name: 'Amsterdam',
      },
    );
  });

  it('should not change state on unknown action', () => {
    const state = { name: 'Paris' };

    expect(cityReducer(state, { type: 'unknown' })).toEqual(state);
  });
});
