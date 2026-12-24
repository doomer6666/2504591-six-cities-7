import { authorizationReducer } from './authorization-reducer';
import { changeAuthorizationStatus, checkAuth, login, logout } from '../action';
import { mockAuthInfo } from '@/mocks/offers';
import type { AuthorizationState } from './authorization-reducer';

const initialState: AuthorizationState = {
  status: 'unknown',
  info: null,
  error: null,
};

describe('authorizationReducer', () => {
  it('should return initial state', () => {
    expect(authorizationReducer(undefined, { type: 'unknown' })).toEqual(
      initialState,
    );
  });

  it('should change authorization status', () => {
    expect(
      authorizationReducer(
        initialState,
        changeAuthorizationStatus('authorized'),
      ),
    ).toEqual({ ...initialState, status: 'authorized' });
  });

  it('should keep auth info when status changes to authorized', () => {
    const state: AuthorizationState = {
      status: 'unauthorized',
      info: mockAuthInfo,
      error: null,
    };

    expect(
      authorizationReducer(state, changeAuthorizationStatus('authorized')),
    ).toEqual({ ...state, status: 'authorized' });
  });

  it('should clear auth info when status changes to unauthorized', () => {
    const state: AuthorizationState = {
      status: 'authorized',
      info: mockAuthInfo,
      error: null,
    };

    expect(
      authorizationReducer(state, changeAuthorizationStatus('unauthorized')),
    ).toEqual({ status: 'unauthorized', info: null, error: null });
  });

  it('should clear auth info when status changes to unknown', () => {
    const state: AuthorizationState = {
      status: 'authorized',
      info: mockAuthInfo,
      error: null,
    };

    expect(
      authorizationReducer(state, changeAuthorizationStatus('unknown')),
    ).toEqual({ status: 'unknown', info: null, error: null });
  });

  it('should clear error on checkAuth pending', () => {
    const state: AuthorizationState = {
      ...initialState,
      error: 'Some error',
    };

    expect(
      authorizationReducer(state, checkAuth.pending('request-id', undefined)),
    ).toEqual({ ...state, error: null });
  });

  it('should set auth info on checkAuth fulfilled', () => {
    expect(
      authorizationReducer(
        initialState,
        checkAuth.fulfilled(mockAuthInfo, 'request-id', undefined),
      ),
    ).toEqual({ status: 'unknown', info: mockAuthInfo, error: null });
  });

  it('should clear info and keep error null on checkAuth rejected with 401', () => {
    const state: AuthorizationState = {
      status: 'authorized',
      info: mockAuthInfo,
      error: null,
    };

    expect(
      authorizationReducer(
        state,
        checkAuth.rejected(new Error('Unauthorized'), 'request-id', undefined, {
          isUnauthorized: true,
          message: '',
        }),
      ),
    ).toEqual({ status: 'authorized', info: null, error: null });
  });

  it('should set error message on checkAuth rejected with server error', () => {
    expect(
      authorizationReducer(
        initialState,
        checkAuth.rejected(new Error('Server error'), 'request-id', undefined, {
          isUnauthorized: false,
          message: 'Server error',
        }),
      ),
    ).toEqual({ status: 'unknown', info: null, error: 'Server error' });
  });

  it('should use error message from action on checkAuth rejected without payload', () => {
    expect(
      authorizationReducer(
        initialState,
        checkAuth.rejected(new Error('Network Error'), 'request-id', undefined),
      ),
    ).toEqual({ status: 'unknown', info: null, error: 'Network Error' });
  });

  it('should set auth info on login fulfilled', () => {
    expect(
      authorizationReducer(
        initialState,
        login.fulfilled(mockAuthInfo, 'request-id', {
          email: mockAuthInfo.email,
          password: 'password',
        }),
      ),
    ).toEqual({ status: 'unknown', info: mockAuthInfo, error: null });
  });

  it('should clear auth info and error on logout fulfilled', () => {
    const state: AuthorizationState = {
      status: 'authorized',
      info: mockAuthInfo,
      error: 'Some error',
    };

    expect(
      authorizationReducer(
        state,
        logout.fulfilled(undefined, 'request-id', undefined),
      ),
    ).toEqual({ status: 'authorized', info: null, error: null });
  });

  it('should not change state on unknown action', () => {
    expect(authorizationReducer(initialState, { type: 'unknown' })).toEqual(
      initialState,
    );
  });
});
