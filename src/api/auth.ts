import client from './client';
import type { User } from '@/types/user';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    client.post<AuthResponse>('/auth/login', payload).then((r) => r.data),
  signup: (payload: SignupPayload) =>
    client.post<AuthResponse>('/auth/signup', payload).then((r) => r.data),
  me: () => client.get<User>('/auth/me').then((r) => r.data),
};
