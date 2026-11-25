'use client';

import React from 'react';
import Link from 'next/link';
import { HeartPulse, Moon, Sun } from 'lucide-react';
import { STORAGE_KEYS } from '@/lib/constants';

export function Navbar() {
  const toggleTheme = () => {
    const nextDark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, nextDark ? 'dark' : 'light');
    } catch {
      // abaikan
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b hairline-border bg-[var(--surface)]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full border border-[var(--primary)]/30 bg-[var(--bg)] flex items-center justify-center text-[var(--primary)]">
            <HeartPulse className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-display font-extrabold text-lg tracking-tight text-[var(--ink)]">
            CARDIAEDGE
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[var(--ink-muted)]">
          <Link href="/scan" className="hover:text-[var(--ink)] transition-colors">
            PulseCam Scan
          </Link>
          <Link href="/dashboard" className="hover:text-[var(--ink)] transition-colors">
            Dashboard
          </Link>
          <Link href="/recovery" className="hover:text-[var(--ink)] transition-colors">
            Pemulihan
          </Link>
          <Link href="/breathe" className="hover:text-[var(--ink)] transition-colors">
            Studio Napas
          </Link>
          <Link href="/settings" className="hover:text-[var(--ink)] transition-colors">
            Pengaturan
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ubah mode terang atau gelap"
            className="min-h-[44px] min-w-[44px] rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--primary)] transition-colors"
          >
            <Sun className="w-4 h-4 hidden dark:block" aria-hidden="true" />
            <Moon className="w-4 h-4 block dark:hidden" aria-hidden="true" />
          </button>
          <Link
            href="/scan"
            className="min-h-[44px] px-4 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-xs font-bold flex items-center"
          >
            Scan 20 Detik
          </Link>
        </div>
      </div>
    </header>
  );
}
