import type { LoginCredentials, User } from '../types/auth';
import { api } from './api';

interface UserResponse {
  user: User;
}

export async function loginRequest(credentials: LoginCredentials): Promise<User> {
  const { data } = await api.post<UserResponse>('/auth/login', credentials);
  return data.user;
}

export async function logoutRequest(): Promise<void> {
  await api.post('/auth/logout');
}

export async function getCurrentUserRequest(): Promise<User> {
  const { data } = await api.get<UserResponse>('/auth/me');
  return data.user;
}
