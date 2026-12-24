import { changeCityName, changeAuthorizationStatus } from './action';
import { reducer } from './reducer';

describe('root reducer', () => {
  it('should return initial state with all slices', () => {
    expect(reducer(undefined, { type: '@@init' })).toEqual({
      authorization: { status: 'unknown', info: null, error: null },
      city: { name: 'Paris' },
      offers: { items: [], favoriteItems: [], status: 'idle', error: null },
    });
  });

  it('should delegate city action to city slice', () => {
    const state = reducer(undefined, { type: '@@init' });
    const nextState = reducer(state, changeCityName('Amsterdam'));

    expect(nextState.city.name).toBe('Amsterdam');
    expect(nextState.authorization).toEqual(state.authorization);
    expect(nextState.offers).toEqual(state.offers);
  });

  it('should delegate authorization action to authorization slice', () => {
    const state = reducer(undefined, { type: '@@init' });
    const nextState = reducer(state, changeAuthorizationStatus('authorized'));

    expect(nextState.authorization.status).toBe('authorized');
    expect(nextState.city).toEqual(state.city);
    expect(nextState.offers).toEqual(state.offers);
  });
});
