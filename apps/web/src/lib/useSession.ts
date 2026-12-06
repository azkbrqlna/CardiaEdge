'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { fetchSessionUser, logout, safeInternalPath } from './auth';
import type { SessionUser } from './types';

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface SessionState {
  status: SessionStatus;
  user: SessionUser | null;
  signOut: () => Promise<void>;
  refresh: () => Promise<SessionUser | null>;
}

// Cache sesi in-memory agar perpindahan tab antar halaman workspace instan tanpa flicker.
let cachedStatus: SessionStatus = 'loading';
let cachedUser: SessionUser | null = null;
let inflightFetch: Promise<SessionUser | null> | null = null;
let manualSignOut = false;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function primeSessionCache(user: SessionUser): void {
  manualSignOut = false;
  cachedUser = user;
  cachedStatus = 'authenticated';
  notifyListeners();
}

export function clearSessionCache(): void {
  cachedUser = null;
  cachedStatus = 'loading';
  inflightFetch = null;
  notifyListeners();
}

function fetchSessionDeduplicated(force = false): Promise<SessionUser | null> {
  if (force) {
    inflightFetch = null;
  }
  if (!inflightFetch) {
    inflightFetch = fetchSessionUser()
      .then((sessionUser) => {
        if (sessionUser) {
          manualSignOut = false;
          cachedUser = sessionUser;
          cachedStatus = 'authenticated';
        } else {
          cachedUser = null;
          cachedStatus = 'unauthenticated';
        }
        notifyListeners();
        return sessionUser;
      })
      .catch(() => {
        cachedUser = null;
        cachedStatus = 'unauthenticated';
        notifyListeners();
        return null;
      })
      .finally(() => {
        inflightFetch = null;
      });
  }
  return inflightFetch;
}

/**
 * Satu-satunya sumber kebenaran sesi pengguna di klien.
 * Sesi dibaca dari cookie `ce_session` lewat `/api/auth/me` dengan cache tersinkron.
 */
export function useSession(): SessionState {
  const [status, setStatus] = useState<SessionStatus>(() => cachedStatus);
  const [user, setUser] = useState<SessionUser | null>(() => cachedUser);

  useEffect(() => {
    let isActive = true;

    const syncFromCache = () => {
      if (!isActive) return;
      setStatus(cachedStatus);
      setUser(cachedUser);
    };

    listeners.add(syncFromCache);

    if (cachedStatus === 'authenticated' && cachedUser) {
      return () => {
        isActive = false;
        listeners.delete(syncFromCache);
      };
    }

    void fetchSessionDeduplicated();

    return () => {
      isActive = false;
      listeners.delete(syncFromCache);
    };
  }, []);

  const refresh = useCallback(async () => {
    return fetchSessionDeduplicated(true);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } catch {
      // Cookie tetap dibersihkan pada redirect berikutnya jika server sementara gagal.
    }
    manualSignOut = true;
    cachedUser = null;
    cachedStatus = 'unauthenticated';
    inflightFetch = null;
    notifyListeners();
  }, []);

  return { status, user, signOut, refresh };
}

/**
 * Memaksa pengguna login sebelum mengakses halaman aplikasi terproteksi.
 * Mengarahkan ke `/auth?next=...&reason=required` (kecuali saat baru saja logout manual).
 */
export function useRequireAuth(): SessionState {
  const router = useRouter();
  const pathname = usePathname();
  const session = useSession();

  useEffect(() => {
    if (session.status !== 'unauthenticated') return;
    if (manualSignOut) {
      router.replace('/auth');
      return;
    }
    const query = typeof window !== 'undefined' ? window.location.search : '';
    const nextTarget = safeInternalPath(`${pathname}${query}`, '/dashboard');
    router.replace(`/auth?next=${encodeURIComponent(nextTarget)}&reason=required`);
  }, [session.status, pathname, router]);

  return session;
}
