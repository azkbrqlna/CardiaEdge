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
}

// Cache sesi in-memory agar perpindahan tab antar halaman workspace instan tanpa flicker "Memeriksa sesi".
let cachedStatus: SessionStatus = 'loading';
let cachedUser: SessionUser | null = null;
let inflightFetch: Promise<SessionUser | null> | null = null;

export function primeSessionCache(user: SessionUser): void {
  cachedUser = user;
  cachedStatus = 'authenticated';
}

export function clearSessionCache(): void {
  cachedUser = null;
  cachedStatus = 'loading';
  inflightFetch = null;
}

function fetchSessionDeduplicated(): Promise<SessionUser | null> {
  if (!inflightFetch) {
    inflightFetch = fetchSessionUser()
      .then((sessionUser) => {
        if (sessionUser) {
          cachedUser = sessionUser;
          cachedStatus = 'authenticated';
        } else {
          cachedUser = null;
          cachedStatus = 'unauthenticated';
        }
        return sessionUser;
      })
      .catch(() => {
        cachedUser = null;
        cachedStatus = 'unauthenticated';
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
 * Sesi dibaca dari cookie `ce_session` lewat `/api/auth/me` dengan cache in-memory.
 */
export function useSession(): SessionState {
  const [status, setStatus] = useState<SessionStatus>(() => cachedStatus);
  const [user, setUser] = useState<SessionUser | null>(() => cachedUser);

  useEffect(() => {
    let isActive = true;

    // Jika sudah terautentikasi di cache, tetap tampil instan tanpa loading;
    // hanya fetch ulang jika cache belum terisi.
    if (cachedStatus === 'authenticated' && cachedUser) {
      return () => {
        isActive = false;
      };
    }

    fetchSessionDeduplicated().then((sessionUser) => {
      if (!isActive) return;
      if (sessionUser) {
        setUser(sessionUser);
        setStatus('authenticated');
      } else {
        setUser(null);
        setStatus('unauthenticated');
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } catch {
      // Cookie tetap dibersihkan pada redirect berikutnya jika server sementara gagal.
    }
    cachedUser = null;
    cachedStatus = 'unauthenticated';
    inflightFetch = null;
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  return { status, user, signOut };
}

/**
 * Memaksa pengguna login sebelum mengakses halaman aplikasi terproteksi.
 * Mengarahkan ke `/auth?next=...&reason=required` jika belum terautentikasi.
 */
export function useRequireAuth(): SessionState {
  const router = useRouter();
  const pathname = usePathname();
  const session = useSession();

  useEffect(() => {
    if (session.status !== 'unauthenticated') return;
    const query = typeof window !== 'undefined' ? window.location.search : '';
    const nextTarget = safeInternalPath(`${pathname}${query}`, '/dashboard');
    router.replace(`/auth?next=${encodeURIComponent(nextTarget)}&reason=required`);
  }, [session.status, pathname, router]);

  return session;
}
