'use client';

import React from 'react';
import { PulseLoadingScreen } from '@/components/ui/PulseLoadingScreen';
import { useRequireAuth } from '@/lib/useSession';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status } = useRequireAuth();

  if (status !== 'authenticated') {
    return (
      <PulseLoadingScreen
        title={status === 'loading' ? 'Menyiapkan Workspace' : 'Mengarahkan ke Masuk'}
        subtitle={
          status === 'loading'
            ? 'Memverifikasi sesi akun Anda…'
            : 'Membuka halaman autentikasi CardiaEdge…'
        }
      />
    );
  }

  return <>{children}</>;
}
