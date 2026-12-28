import axios from 'axios';
import type { AxiosInstance } from 'axios';

const BACKEND_URL = 'https://14.design.htmlacademy.pro/six-cities';
const AUTH_TOKEN_KEY = 'six-cities-token';
const REQUEST_TIMEOUT = 5000;

export const getAuthToken = (): string | null =>
  localStorage.getItem(AUTH_TOKEN_KEY);

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
};

export const createAPI = (): AxiosInstance => {
  const api = axios.create({
    baseURL: BACKEND_URL,
    timeout: REQUEST_TIMEOUT,
  });

  api.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
      config.headers['X-Token'] = token;
    }
    return config;
  });

  return api;
};
