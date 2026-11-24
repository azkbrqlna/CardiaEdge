'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchSessionUser, forgetGuestMode, hasGuestMode, logout } from './auth';
import type { SessionUser } from './types';

/**
 * `anonymous` = belum masuk dan belum memilih Mode Tamu → halaman terproteksi
 * wajib mengarahkan ke `/auth`.
 */
export type SessionStatus = 'loading' | 'authenticated' | 'guest' | 'anonymous';

export interface SessionState {
  status: SessionStatus;
  user: SessionUser | null;
  signOut: () => Promise<void>;
}

/**
 * Satu-satunya sumber kebenaran mode pengguna di klien.
 * Sesi login dibaca dari cookie `dn_session` lewat `/api/auth/me`; Mode Tamu
 * hanya penanda lokal sehingga tidak pernah dikirim ke server.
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
          setStatus(hasGuestMode() ? 'guest' : 'anonymous');
        }
      })
      .catch(() => {
        // Gagal jaringan: jangan menendang pengguna yang sudah memilih Mode Tamu.
        if (!isActive) return;
        setStatus(hasGuestMode() ? 'guest' : 'anonymous');
      });

    return () => {
      isActive = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } catch {
      // Cookie akan tetap dihapus saat kedaluwarsa; pengalaman keluar tetap mulus.
    }
    forgetGuestMode();
    setUser(null);
    setStatus('anonymous');
  }, []);

  return { status, user, signOut };
}
