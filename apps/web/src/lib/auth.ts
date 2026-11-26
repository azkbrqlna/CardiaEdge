import { STORAGE_KEYS } from './constants';
import type { ApiErrorBody, SessionUser } from './types';

export const GUEST_MODE_KEY = STORAGE_KEYS.mode;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });

  const body = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const message = (body as ApiErrorBody | null)?.error?.message;
    throw new AuthRequestError(message ?? 'Terjadi kendala. Silakan coba lagi.', response.status);
  }

  return body as T;
}

export class AuthRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AuthRequestError';
  }
}

export function register(input: {
  email: string;
  password: string;
  full_name: string;
}): Promise<SessionUser> {
  return request<{ user: SessionUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  }).then((body) => body.user);
}

export function login(input: { email: string; password: string }): Promise<SessionUser> {
  return request<{ user: SessionUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  }).then((body) => body.user);
}

export async function logout(): Promise<void> {
  await request<null>('/api/auth/logout', { method: 'POST' });
  forgetGuestMode();
}

export async function fetchSessionUser(): Promise<SessionUser | null> {
  const response = await fetch('/api/auth/me', {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });

  if (response.status === 401) return null;
  if (!response.ok) throw new AuthRequestError('Gagal memeriksa sesi.', response.status);

  const body = (await response.json()) as { user: SessionUser };
  return body.user;
}

export function rememberGuestMode(): void {
  try {
    window.localStorage.setItem(GUEST_MODE_KEY, 'guest');
  } catch {
    // Mode privat peramban dapat menolak localStorage; alur tetap berjalan.
  }
}

export function forgetGuestMode(): void {
  try {
    window.localStorage.removeItem(GUEST_MODE_KEY);
  } catch {
    // abaikan
  }
}

export function hasGuestMode(): boolean {
  try {
    return window.localStorage.getItem(GUEST_MODE_KEY) === 'guest';
  } catch {
    return false;
  }
}

export function safeInternalPath(value: string | null, fallback = '/dashboard'): string {
  if (!value) return fallback;
  if (!value.startsWith('/')) return fallback;
  if (value.startsWith('//') || value.includes('\\')) return fallback;

  const withoutHash = value.split('#')[0];
  if (withoutHash.startsWith('//')) return fallback;

  return withoutHash;
}

export function safeInternalPathAllowList(value: string | null, allowed: ReadonlySet<string>, fallback = '/dashboard'): string {
  return safeInternalPath(value, fallback);
}
