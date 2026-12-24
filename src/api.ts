import axios from 'axios';
import type { AxiosInstance } from 'axios';

const BACKEND_URL = 'https://14.design.htmlacademy.pro/six-cities';
const AUTH_TOKEN_KEY = 'six-cities-token';
const REQUEST_TIMEOUT = 5000;

export const setAuthToken = (api: AxiosInstance, token: string | null) => {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }

  api.defaults.headers.common['X-Token'] = token ?? '';
};

export const createAPI = () =>
  axios.create({
    baseURL: BACKEND_URL,
    timeout: REQUEST_TIMEOUT,
    headers: {
      'X-Token': localStorage.getItem(AUTH_TOKEN_KEY) ?? '',
    },
  });
