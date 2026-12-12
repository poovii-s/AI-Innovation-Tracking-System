import type { AppState, User } from './types';

const TOKEN_KEY = 'alia_jwt_token_v1';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`/api/v1${path}`, { ...options, headers });
  const text = await res.text();
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = text ? (JSON.parse(text) as Record<string, unknown>) : null;
  } catch {
    parsed = null;
  }

  if (!res.ok) {
    const detail =
      (parsed && typeof parsed.detail === 'string' && parsed.detail) ||
      (parsed && typeof parsed.message === 'string' && parsed.message) ||
      `Request failed (${res.status})`;
    throw new ApiError(res.status, detail);
  }
  return parsed as T;
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch('/api/v1/health', { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface StateEnvelope {
  state: AppState;
}
