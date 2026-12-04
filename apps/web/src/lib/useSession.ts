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

/**
 * Satu-satunya sumber kebenaran sesi pengguna di klien.
 * Sesi dibaca dari cookie `ce_session` lewat `/api/auth/me`.
 */
export function useSession(): SessionState {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let isActive = true;

    fetchSessionUser()
      .then((sessionUser) => {
        if (!isActive) return;
        if (sessionUser) {
          setUser(sessionUser);
          setStatus('authenticated');
        } else {
          setUser(null);
          setStatus('unauthenticated');
        }
      })
      .catch(() => {
        if (!isActive) return;
        setUser(null);
        setStatus('unauthenticated');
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
