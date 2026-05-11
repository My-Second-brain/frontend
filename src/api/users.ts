import client from './client';
import type { User, UserStats, UserPreferences } from '@/types/user';

export const usersApi = {
  me: () => client.get<User>('/users/me').then((r) => r.data),
  stats: () => client.get<UserStats>('/users/me/stats').then((r) => r.data),
  update: (payload: Partial<User & UserPreferences>) =>
    client.patch<User>('/users/me', payload).then((r) => r.data),
  deleteAccount: () => client.delete('/users/me'),
};
