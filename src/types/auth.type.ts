export type AuthorizationStatus = 'unknown' | 'authorized' | 'unauthorized';

export type AuthInfo = {
  token: string;
  email: string;
  avatarUrl: string;
  isPro: boolean;
};

export type LoginCredentials = {
  email: string;
  password: string;
};
