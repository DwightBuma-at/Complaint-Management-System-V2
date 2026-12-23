export interface User {
  id: string;
  name: string;
  username: string;
  role: string;
  metadata?: Record<string, string | number | undefined>;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  error?: {
    code?: string;
    message?: string;
    details?: ApiErrorDetail[];
  };
}
