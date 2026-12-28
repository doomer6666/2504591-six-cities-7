import type { Offer } from '@/types/offer.type';
import { createAction, createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import type {
  AuthInfo,
  AuthorizationStatus,
  FavoriteStatus,
  LoginCredentials,
} from '@/types';
import { getAuthToken, setAuthToken } from '@/api';

export const changeCityName = createAction<string>('city/change');
export const changeAuthorizationStatus = createAction<AuthorizationStatus>(
  'authorization/change',
);

export const fetchOffers = createAsyncThunk<
  Offer[],
  void,
  { extra: AxiosInstance }
>('offers/fetch', async (_arg, { extra: api }) => {
  const { data } = await api.get<Offer[]>('/offers');
  return data;
});

export const fetchFavoriteOffers = createAsyncThunk<
  Offer[],
  void,
  { extra: AxiosInstance }
>('favorites/fetch', async (_arg, { extra: api }) => {
  const { data } = await api.get<Offer[]>('/favorite');
  return data;
});

export const changeFavoriteStatus = createAsyncThunk<
  Offer,
  { offerId: string; status: FavoriteStatus },
  { extra: AxiosInstance }
>('favorites/change', async ({ offerId, status }, { extra: api }) => {
  const encodedId = encodeURIComponent(offerId);
  const { data } = await api.post<Offer>(`/favorite/${encodedId}/${status}`);
  return data;
});

type AuthThunkConfig = {
  extra: AxiosInstance;
  rejectValue: { isUnauthorized: boolean; message: string };
};

const getErrorMessage = (error: unknown) => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Не удалось выполнить запрос авторизации.';
};

export const checkAuth = createAsyncThunk<AuthInfo, void, AuthThunkConfig>(
  'authorization/check',
  async (_arg, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<AuthInfo>('/login');
      setAuthToken(data.token);
      dispatch(changeAuthorizationStatus('authorized'));
      dispatch(fetchFavoriteOffers());
      return data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        setAuthToken(null);
        dispatch(changeAuthorizationStatus('unauthorized'));
        return rejectWithValue({
          isUnauthorized: true,
          message: '',
        });
      }

      dispatch(changeAuthorizationStatus('unauthorized'));
      return rejectWithValue({
        isUnauthorized: false,
        message: getErrorMessage(error),
      });
    }
  },
);

export const login = createAsyncThunk<
  AuthInfo,
  LoginCredentials,
  AuthThunkConfig
>(
  'authorization/login',
  async (credentials, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<AuthInfo>('/login', credentials);
      setAuthToken(data.token);
      dispatch(changeAuthorizationStatus('authorized'));
      dispatch(fetchFavoriteOffers());
      return data;
    } catch (error) {
      return rejectWithValue({
        isUnauthorized: false,
        message: getErrorMessage(error),
      });
    }
  },
);

export const logout = createAsyncThunk<void, void, { extra: AxiosInstance }>(
  'authorization/logout',
  async (_arg, { dispatch, extra: api }) => {
    const token = getAuthToken() ?? '';
    const request = api
      .delete('/logout', { headers: { 'X-Token': token } })
      .catch(() => undefined);
    setAuthToken(null);
    dispatch(changeAuthorizationStatus('unauthorized'));
    await request;
  },
);
