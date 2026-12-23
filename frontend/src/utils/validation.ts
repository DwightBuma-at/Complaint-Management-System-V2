import type { LoginCredentials } from '../types/auth';

export interface LoginFormErrors {
  username: string;
  password: string;
}

export function validateUsername(value: string): string {
  if (!value.trim()) {
    return 'Enter your username.';
  }
  return '';
}

export function validatePassword(value: string): string {
  if (!value) {
    return 'Enter your password.';
  }
  return '';
}

export function validateLoginForm({
  username,
  password,
}: LoginCredentials): LoginFormErrors {
  return {
    username: validateUsername(username),
    password: validatePassword(password),
  };
}
