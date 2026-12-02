import axios from 'axios';
import type { AxiosInstance } from 'axios';

const BACKEND_URL = 'https://14.design.htmlacademy.pro/six-cities';
const AUTH_TOKEN_KEY = 'six-cities-token';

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
    timeout: 5000,
    headers: {
      'X-Token': localStorage.getItem(AUTH_TOKEN_KEY) ?? '',
    },
  });
