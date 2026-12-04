'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { useRequireAuth } from '@/lib/useSession';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status } = useRequireAuth();

  if (status !== 'authenticated') {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[var(--bg)] text-[var(--ink-muted)] text-xs font-mono uppercase tracking-wider gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" aria-hidden="true" />
        <span>{status === 'loading' ? 'Memeriksa sesi akun…' : 'Mengarahkan ke halaman masuk…'}</span>
      </div>
    );
  }

  return <>{children}</>;
}

